import time
from collections import defaultdict, deque
from threading import Lock
from fastapi import Request
from fastapi.responses import JSONResponse

AI_PATHS = {
    "/api/roadmap",
    "/api/resume-analysis",
    "/api/resume-upload",
    "/api/interview-prep",
    "/api/interview-evaluate",
    "/api/github-live-review",
    "/api/linkedin-review",
}

EXEMPT_PATHS = {"/", "/api/health", "/docs", "/openapi.json", "/redoc"}


class SlidingWindowRateLimiter:
    """Thread-safe in-memory sliding-window rate limiter per client IP."""

    def __init__(self, ai_limit: int = 10, general_limit: int = 60, window_seconds: int = 60):
        self.ai_limit = ai_limit
        self.general_limit = general_limit
        self.window_seconds = window_seconds
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def _get_client_ip(self, request: Request) -> str:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

    def check(self, request: Request) -> tuple[bool, int, int]:
        path = request.url.path
        if request.method in ("OPTIONS", "HEAD") or path in EXEMPT_PATHS:
            return True, 0, 0

        is_ai = path in AI_PATHS
        limit = self.ai_limit if is_ai else self.general_limit
        bucket_key = f"{self._get_client_ip(request)}:{'ai' if is_ai else 'gen'}"
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            q = self._buckets[bucket_key]
            while q and q[0] <= cutoff:
                q.popleft()

            if len(q) >= limit:
                retry_after = max(1, int(self.window_seconds - (now - q[0])) + 1)
                return False, retry_after, limit

            q.append(now)
            remaining = max(0, limit - len(q))
            return True, 0, remaining


rate_limiter = SlidingWindowRateLimiter(ai_limit=10, general_limit=60, window_seconds=60)


async def rate_limit_middleware(request: Request, call_next):
    allowed, retry_after, info = rate_limiter.check(request)
    if not allowed:
        return JSONResponse(
            status_code=429,
            content={
                "error": f"Rate limit exceeded. Please wait {retry_after}s before trying again.",
                "retry_after_seconds": retry_after,
            },
            headers={"Retry-After": str(retry_after)},
        )
    response = await call_next(request)
    return response
