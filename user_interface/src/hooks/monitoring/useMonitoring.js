import { useCallback, useEffect, useState } from 'react';
import { monitoringApi, normalizeMonitoringState } from '@/services/monitoring/monitoringApi';
import useMonitoringStore, { initMonitoringRealtime, teardownMonitoringRealtime } from '@/store/useMonitoringStore';
import useWebSocketStore from '@/store/useWebSocketStore';

export function useMonitoringState(filters = {}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const setMonitoringState = useMonitoringStore((s) => s.setMonitoringState);
  const initSlotsFromStreams = useMonitoringStore((s) => s.initSlotsFromStreams);
  const layoutMode = useMonitoringStore((s) => s.layoutMode);
  const customLayout = useMonitoringStore((s) => s.customLayout);
  const connect = useWebSocketStore((s) => s.connect);

  const fetchState = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await monitoringApi.getState({
        group_id: filters.groupId || undefined,
        status: filters.status || undefined,
      });
      const normalized = normalizeMonitoringState(data);
      setMonitoringState(normalized);
      initSlotsFromStreams(normalized.streams, layoutMode, customLayout);
    } catch (err) {
      setError(err.message || 'Failed to load monitoring state');
    } finally {
      setLoading(false);
    }
  }, [filters.groupId, filters.status, layoutMode, customLayout, setMonitoringState, initSlotsFromStreams]);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  useEffect(() => {
    initMonitoringRealtime();
    connect();
    return () => {
      teardownMonitoringRealtime();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { loading, error, refetch: fetchState };
}

export function useMonitoringSession() {
  const sessionId = useMonitoringStore((s) => s.sessionId);
  const setSessionId = useMonitoringStore((s) => s.setSessionId);

  const ensureSession = useCallback(async (payload) => {
    if (sessionId) return sessionId;
    const data = await monitoringApi.createSession(payload);
    setSessionId(data.session.session_id);
    return data.session.session_id;
  }, [sessionId, setSessionId]);

  const updateSession = useCallback(async (payload) => {
    const id = sessionId || (await ensureSession(payload));
    await monitoringApi.updateSession(id, payload);
  }, [sessionId, ensureSession]);

  return { sessionId, ensureSession, updateSession };
}

export function useStreamDiagnostics(cameraId) {
  const [diagnostics, setDiagnostics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDiagnostics = useCallback(async () => {
    if (!cameraId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await monitoringApi.getDiagnostics(cameraId);
      setDiagnostics(data.diagnostics);
    } catch (err) {
      setError(err.message || 'Failed to load diagnostics');
    } finally {
      setLoading(false);
    }
  }, [cameraId]);

  useEffect(() => {
    fetchDiagnostics();
  }, [fetchDiagnostics]);

  return { diagnostics, loading, error, refetch: fetchDiagnostics };
}
