import { useCallback, useEffect, useState } from 'react';
import { pipelineApi } from '@/services/pipeline/pipelineApi';

export function usePipelineStatus(options = {}) {
  const { enabled = true } = options;
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);

  const refetch = useCallback(async ({ silent = false } = {}) => {
    if (!enabled) return null;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await pipelineApi.getStatus();
      setStatus(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to load pipeline status');
      throw err;
    } finally {
      if (!silent) setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (enabled) refetch().catch(() => {});
  }, [enabled, refetch]);

  return {
    status,
    sessions: status?.sessions || [],
    liveSessions: (status?.sessions || []).filter((s) => s.state === 'live').length,
    loading,
    error,
    refetch,
  };
}

export default usePipelineStatus;
