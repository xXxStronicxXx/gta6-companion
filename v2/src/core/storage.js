/**
 * Local storage adapter for the browser demo.
 * Centralizes JSON parsing and handles unavailable/quota-limited storage.
 * This is not a cloud-sync or security boundary.
 */
export function readJson(key, fallback = null) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readText(key, fallback = "") {
  try {
    return globalThis.localStorage?.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeText(key, value) {
  try {
    globalThis.localStorage?.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}
