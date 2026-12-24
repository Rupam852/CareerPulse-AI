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
    "/api/jd-match",
    "/api/cover-letter",
}

EXEMPT_PATHS = {"/", "/api/health", "/docs", "/openapi.json", "/redoc"}


class SlidingWindowRateLimiter:
    """Thread-safe in-memory rate limiter with a 1-hour cooldown ban for repeated burst abuse."""

    def __init__(
        self,
        ai_limit: int = 10,
        general_limit: int = 60,
        window_seconds: int = 60,
        max_strikes: int = 3,
        ban_seconds: int = 3600,
    ):
        self.ai_limit = ai_limit
        self.general_limit = general_limit
        self.window_seconds = window_seconds
        self.max_strikes = max_strikes
        self.ban_seconds = ban_seconds
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._strikes: dict[str, deque[float]] = defaultdict(deque)
        self._banned_until: dict[str, float] = {}
        self._lock = Lock()

    def _get_client_ip(self, request: Request) -> str:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.client.host if request.client else "unknown"

    def check(self, request: Request) -> tuple[bool, int, bool]:
        path = request.url.path
        if request.method in ("OPTIONS", "HEAD") or path in EXEMPT_PATHS:
            return True, 0, False

        ip = self._get_client_ip(request)
        is_ai = path in AI_PATHS
        limit = self.ai_limit if is_ai else self.general_limit
        bucket_key = f"{ip}:{'ai' if is_ai else 'gen'}"
        now = time.monotonic()
        cutoff = now - self.window_seconds

        with self._lock:
            ban_exp = self._banned_until.get(ip)
            if ban_exp:
                if now < ban_exp:
                    return False, max(1, int(ban_exp - now)), True
                del self._banned_until[ip]

            q = self._buckets[bucket_key]
            while q and q[0] <= cutoff:
                q.popleft()

            if len(q) >= limit:
                strikes = self._strikes[ip]
                strike_cutoff = now - 600
                while strikes and strikes[0] <= strike_cutoff:
                    strikes.popleft()
                strikes.append(now)

                if len(strikes) >= self.max_strikes:
                    self._banned_until[ip] = now + self.ban_seconds
                    strikes.clear()
                    return False, self.ban_seconds, True

                retry_after = max(1, int(self.window_seconds - (now - q[0])) + 1)
                return False, retry_after, False

            q.append(now)
            return True, 0, False


rate_limiter = SlidingWindowRateLimiter(
    ai_limit=10,
    general_limit=60,
    window_seconds=60,
    max_strikes=3,
    ban_seconds=3600,
)


async def rate_limit_middleware(request: Request, call_next):
    allowed, retry_after, is_banned = rate_limiter.check(request)
    if not allowed:
        if is_banned:
            mins = max(1, (retry_after + 59) // 60)
            msg = f"Too many repeated requests. Temporarily blocked for ~{mins} minutes."
        else:
            msg = f"Rate limit exceeded. Please wait {retry_after}s before trying again."
        return JSONResponse(
            status_code=429,
            content={"error": msg, "retry_after_seconds": retry_after},
            headers={"Retry-After": str(retry_after)},
        )
    return await call_next(request)
