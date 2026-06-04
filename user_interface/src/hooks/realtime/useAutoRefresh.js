import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { dedupeRefresh } from './refreshManager';
import { useVisibilityRefresh } from './useVisibilityRefresh';

/**
 * Lightweight interval-based auto-refresh for active dashboards.
 *
 * - Pauses when tab hidden (optional)
 * - Dedupes overlapping requests
 * - Debounces manual refreshNow() calls
 * - Only runs while mounted (active dashboard)
 */
export function useAutoRefresh({
  interval,
  onRefresh,
  enabled = true,
  pauseWhenHidden = true,
  debounceMs = 300,
  refreshKey,
} = {}) {
  const reactId = useId();
  const key = refreshKey || reactId;

  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;

  const debounceRef = useRef(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(null);

  const { isVisible, isHidden } = useVisibilityRefresh();
  const isPaused = pauseWhenHidden && isHidden;

  const runRefresh = useCallback(
    async ({ silent = true } = {}) => {
      if (!enabled) return null;

      setIsRefreshing(true);
      try {
        const result = await dedupeRefresh(key, async () => {
          return onRefreshRef.current?.({ silent });
        });
        if (result !== null) {
          setLastRefreshedAt(Date.now());
        }
        return result;
      } finally {
        setIsRefreshing(false);
      }
    },
    [enabled, key]
  );

  const refreshNow = useCallback(
    (opts = {}) => {
      if (debounceMs > 0) {
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
          runRefresh({ silent: opts.silent ?? false });
        }, debounceMs);
        return;
      }
      return runRefresh({ silent: opts.silent ?? false });
    },
    [debounceMs, runRefresh]
  );

  const startRefresh = useCallback(() => runRefresh({ silent: true }), [runRefresh]);

  const stopRefresh = useCallback(() => {
    clearTimeout(debounceRef.current);
  }, []);

  useEffect(() => {
    if (!enabled || !interval || interval <= 0) return undefined;
    if (isPaused) return undefined;

    const timer = setInterval(() => {
      runRefresh({ silent: true });
    }, interval);

    return () => clearInterval(timer);
  }, [enabled, interval, isPaused, runRefresh]);

  useEffect(
    () => () => {
      clearTimeout(debounceRef.current);
    },
    []
  );

  return {
    refreshNow,
    startRefresh,
    stopRefresh,
    isRefreshing,
    lastRefreshedAt,
    isPaused,
    isVisible,
  };
}

export default useAutoRefresh;
