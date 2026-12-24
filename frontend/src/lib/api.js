export function getApiBaseUrl() {
  const stored = localStorage.getItem('render_backend_url');
  if (stored) return stored.replace(/\/$/, '');

  const envUrl = import.meta.env.VITE_BACKEND_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');

  const isLocal =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';
  if (isLocal) return 'http://127.0.0.1:8000';

  return '';
}

export function getApiKey() {
  return localStorage.getItem('gemini_api_key') || '';
}

export function setApiKey(key) {
  if (key && key.trim()) {
    localStorage.setItem('gemini_api_key', key.trim());
  } else {
    localStorage.removeItem('gemini_api_key');
  }
}

async function parseJsonSafe(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { error: text || `Server returned HTTP ${res.status}` };
  }
}

export async function apiPost(path, payload) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.error || data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export async function apiUpload(path, formData) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    body: formData,
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.error || data.detail || `Upload failed (${res.status})`);
  }
  return data;
}
