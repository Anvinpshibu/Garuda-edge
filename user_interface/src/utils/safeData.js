/**
 * Safe data helpers — prevent blank screens from undefined API payloads.
 */
export function ensureArray(value) {
  if (Array.isArray(value)) return value;
  if (value == null) return [];
  return [value];
}

export function safeMap(list, mapper, fallback = []) {
  const arr = ensureArray(list);
  try {
    return arr.map(mapper);
  } catch (err) {
    console.error('[safeMap]', err);
    return fallback;
  }
}

export function safeGet(obj, path, defaultValue = null) {
  if (!obj || !path) return defaultValue;
  const keys = String(path).split('.');
  let cur = obj;
  for (const key of keys) {
    if (cur == null) return defaultValue;
    cur = cur[key];
  }
  return cur ?? defaultValue;
}
