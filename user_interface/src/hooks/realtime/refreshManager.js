/**
 * Lightweight refresh scheduling utilities — no websockets, deduped in-flight requests.
 */

export const REFRESH_INTERVALS = {
  monitoring: 10_000,
  alerts: 5_000,
  headcount: 15_000,
  crowd: 15_000,
  deviceHealth: 20_000,
  incidents: 30_000,
  security: 10_000,
};

const inFlight = new Map();

/**
 * Prevent overlapping requests for the same refresh key.
 * Returns null if a refresh is already in progress.
 */
export async function dedupeRefresh(key, fn) {
  if (inFlight.get(key)) {
    return null;
  }

  const promise = Promise.resolve().then(fn);
  inFlight.set(key, promise);

  try {
    return await promise;
  } finally {
    if (inFlight.get(key) === promise) {
      inFlight.delete(key);
    }
  }
}

export function isRefreshInFlight(key) {
  return inFlight.has(key);
}

/**
 * Per-dashboard refresh scheduler (optional imperative API).
 */
export function createRefreshScheduler() {
  const timers = new Map();

  return {
    start(key, intervalMs, callback) {
      this.stop(key);
      if (!intervalMs || intervalMs <= 0) return;
      const id = setInterval(() => {
        dedupeRefresh(key, callback);
      }, intervalMs);
      timers.set(key, id);
    },

    stop(key) {
      const id = timers.get(key);
      if (id) {
        clearInterval(id);
        timers.delete(key);
      }
    },

    stopAll() {
      for (const id of timers.values()) {
        clearInterval(id);
      }
      timers.clear();
    },

    refreshNow(key, callback) {
      return dedupeRefresh(key, callback);
    },
  };
}

/** Singleton scheduler for shared imperative control if needed */
export const refreshManager = createRefreshScheduler();

export default refreshManager;
