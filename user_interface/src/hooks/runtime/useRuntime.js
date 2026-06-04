import { useCallback, useEffect, useState } from 'react';
import { runtimeApi, normalizeRuntimeOverview } from '@/services/runtime/runtimeApi';
import useRuntimeStore, { initRuntimeRealtime, teardownRuntimeRealtime } from '@/store/useRuntimeStore';

export function useRuntimeOverview() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const setOverview = useRuntimeStore((s) => s.setOverview);
  const setLogs = useRuntimeStore((s) => s.setLogs);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overview, logsData] = await Promise.all([
        runtimeApi.getOverview(),
        runtimeApi.getLogs({ limit: 100 }),
      ]);
      setOverview(normalizeRuntimeOverview(overview));
      setLogs(logsData.logs || []);
    } catch (err) {
      setError(err.message || 'Failed to load runtime');
    } finally {
      setLoading(false);
    }
  }, [setOverview, setLogs]);

  useEffect(() => {
    fetchOverview();
    initRuntimeRealtime();
    return () => teardownRuntimeRealtime();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { loading, error, refetch: fetchOverview };
}

export function useRuntimeDiagnostics() {
  const [diagnostics, setDiagnostics] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchDiagnostics = useCallback(async () => {
    setLoading(true);
    try {
      const data = await runtimeApi.getDiagnostics();
      setDiagnostics(data);
    } finally {
      setLoading(false);
    }
  }, []);

  return { diagnostics, loading, fetchDiagnostics };
}
