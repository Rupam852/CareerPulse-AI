const PREFIX = 'careerpulse_history_';
const MAX_ITEMS = 5;

export function getHistory(toolKey) {
  try {
    const raw = localStorage.getItem(`${PREFIX}${toolKey}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(toolKey, label, data, dedupeKey = label) {
  if (!label || !data) return [];
  try {
    const current = getHistory(toolKey);
    const key = dedupeKey || label;
    const entry = {
      id: `${Date.now()}`,
      key,
      label,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      data,
    };
    const next = [entry, ...current.filter((item) => (item.key || item.label) !== key)].slice(0, MAX_ITEMS);
    localStorage.setItem(`${PREFIX}${toolKey}`, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearHistory(toolKey) {
  try {
    localStorage.removeItem(`${PREFIX}${toolKey}`);
  } catch {}
  return [];
}
