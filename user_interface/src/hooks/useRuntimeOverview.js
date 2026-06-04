import { useCallback, useEffect, useState } from 'react';
import { runtimeApi } from '@/services/runtime/runtimeApi';

export function useRuntimeOverview(options = {}) {
  const { enabled = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);

  const refetch = useCallback(async ({ silent = false } = {}) => {
    if (!enabled) return null;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const overview = await runtimeApi.getOverview();
      setData(overview);
      return overview;
    } catch (err) {
      setError(err.message || 'Failed to load runtime overview');
      throw err;
    } finally {
      if (!silent) setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (enabled) refetch().catch(() => {});
  }, [enabled, refetch]);

  return {
    overview: data,
    runtime: data?.runtime || null,
    metrics: data?.metrics || null,
    health: data?.health || null,
    pipelines: data?.pipelines || [],
    loading,
    error,
    refetch,
  };
}

export default useRuntimeOverview;
