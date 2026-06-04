import { useCallback, useEffect, useState } from 'react';
import { healthApi } from '@/services/health/healthApi';
import useHealthStore, { initHealthRealtime, teardownHealthRealtime } from '@/store/useHealthStore';

export function useHealthHub() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const setOverview = useHealthStore((s) => s.setOverview);
  const setTimeline = useHealthStore((s) => s.setTimeline);
  const setServices = useHealthStore((s) => s.setServices);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overview, timeline, services] = await Promise.all([
        healthApi.getOverview(),
        healthApi.getTimeline({ limit: 50 }),
        healthApi.getServices(),
      ]);
      setOverview(overview);
      setTimeline(timeline.timeline || []);
      setServices(services.services || {});
    } catch (err) {
      setError(err.message || 'Failed to load health data');
    } finally {
      setLoading(false);
    }
  }, [setOverview, setTimeline, setServices]);

  useEffect(() => {
    initHealthRealtime();
    return () => teardownHealthRealtime();
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { loading, error, refetch: fetchAll };
}

export function useHealthLogs(filters = {}) {
  const [loading, setLoading] = useState(true);
  const setLogs = useHealthStore((s) => s.setLogs);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await healthApi.getLogs(filters);
      setLogs(data.logs || []);
    } finally {
      setLoading(false);
    }
  }, [filters, setLogs]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return { loading, refetch: fetchLogs };
}
