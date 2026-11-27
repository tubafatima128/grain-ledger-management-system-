/* Data tier: thin wrapper over browser localStorage. */
const Store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem('gl_' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback; // corrupted data falls back to a safe default
    }
  },
  set(key, value) { localStorage.setItem('gl_' + key, JSON.stringify(value)); },
  remove(key) { localStorage.removeItem('gl_' + key); },
  newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
};
