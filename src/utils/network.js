/**
 * Lightweight client-side network status, slow-request detection,
 * request classification, and Data-Saver awareness utilities.
 */

const listeners = new Set();
const slowPendingIds = new Set();
let isOnlineState =
  typeof navigator !== "undefined" ? navigator.onLine !== false : true;
let listenersAttached = false;

const emitStatus = () => {
  const snapshot = {
    isOnline: isOnlineState,
    isSlow: isOnlineState && slowPendingIds.size > 0,
  };
  listeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
};

const attachGlobalListeners = () => {
  if (listenersAttached || typeof window === "undefined") return;
  listenersAttached = true;

  window.addEventListener("online", () => {
    isOnlineState = true;
    emitStatus();
  });

  window.addEventListener("offline", () => {
    isOnlineState = false;
    slowPendingIds.clear();
    emitStatus();
  });
};

export const getNetworkSnapshot = () => ({
  isOnline:
    typeof navigator !== "undefined" ? navigator.onLine !== false : isOnlineState,
  isSlow: isOnlineState && slowPendingIds.size > 0,
});

export const subscribeNetworkStatus = (callback) => {
  attachGlobalListeners();
  listeners.add(callback);
  callback(getNetworkSnapshot());
  return () => {
    listeners.delete(callback);
  };
};

let nextRequestId = 1;

/**
 * Tracks a network request; marks status as "slow" if it exceeds `thresholdMs`.
 * Returns a cleanup callback to invoke in `finally`.
 */
export const trackSlowRequest = (thresholdMs = 2400) => {
  attachGlobalListeners();
  const id = nextRequestId++;
  let markedSlow = false;

  const timer = setTimeout(() => {
    if (isOnlineState) {
      markedSlow = true;
      slowPendingIds.add(id);
      emitStatus();
    }
  }, thresholdMs);

  return () => {
    clearTimeout(timer);
    if (markedSlow) {
      slowPendingIds.delete(id);
      emitStatus();
    }
  };
};

export const isCancelError = (err) =>
  Boolean(
    err &&
      (err.name === "CanceledError" ||
        err.name === "AbortError" ||
        err.code === "ERR_CANCELED")
  );

export const shouldAvoidPrefetch = () => {
  if (typeof navigator === "undefined") return true;
  if (navigator.onLine === false) return true;
  const conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
};

export const getFriendlyNetworkError = (err, fallbackMessage) => {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return "You appear to be offline. Check your internet connection and try again.";
  }
  if (err?.code === "ECONNABORTED" || /timeout/i.test(err?.message || "")) {
    return "The request timed out due to a slow connection. Please try again.";
  }
  const status = err?.response?.status;
  if (status === 404) {
    return "The requested movie information could not be found.";
  }
  if (status === 429) {
    return "TMDB rate limit reached briefly. Please retry in a moment.";
  }
  if (status >= 500) {
    return "TMDB servers are temporarily busy. Please try again.";
  }
  return (
    fallbackMessage ||
    "Unable to reach TMDB right now. Check your connection and try again."
  );
};
