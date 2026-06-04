import { useCallback, useEffect, useState } from 'react';
import { analyticsApi } from '@/services/analytics/analyticsApi';
import useAnalyticsStore, { initAnalyticsRealtime, teardownAnalyticsRealtime } from '@/store/useAnalyticsStore';

export function useAnalyticsHub() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const filters = useAnalyticsStore((s) => s.filters);
  const setOverview = useAnalyticsStore((s) => s.setOverview);
  const setTrend7d = useAnalyticsStore((s) => s.setTrend7d);
  const setRealtime = useAnalyticsStore((s) => s.setRealtime);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overview, trends7d, realtime] = await Promise.all([
        analyticsApi.getOverview(),
        analyticsApi.getTrends({ range: '7d' }),
        analyticsApi.getRealtime(),
      ]);
      setOverview(overview);
      setTrend7d(trends7d.points || []);
      setRealtime(realtime.realtime);
    } catch (err) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, [setOverview, setTrend7d, setRealtime]);

  useEffect(() => {
    initAnalyticsRealtime();
    return () => teardownAnalyticsRealtime();
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { loading, error, refetch: fetchAll, filters };
}
