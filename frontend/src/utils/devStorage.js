const DEV_CONTEXT_KEY = "hive_dev_context";

export function getStoredDevContext() {
  try {
    const raw = sessionStorage.getItem(DEV_CONTEXT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredDevContext(ctx) {
  try {
    if (!ctx) {
      sessionStorage.removeItem(DEV_CONTEXT_KEY);
      return;
    }
    sessionStorage.setItem(DEV_CONTEXT_KEY, JSON.stringify(ctx));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearStoredDevContext() {
  try {
    sessionStorage.removeItem(DEV_CONTEXT_KEY);
  } catch {
    // Ignore storage errors
  }
}
