import { useEffect, useState, useCallback } from 'react';
import { streamApi } from '@/services/streams/streamApi';
import useMonitoringStore from '@/store/useMonitoringStore';

export function useStreamGateway(cameraId) {
  const [playback, setPlayback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const updateStream = useMonitoringStore((s) => s.updateStream);

  const start = useCallback(async () => {
    if (!cameraId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await streamApi.getPlayback(cameraId);
      setPlayback(data);
      updateStream(cameraId, {
        state: data.state || 'live',
        hlsUrl: data.hls_url,
        message: data.playback?.message,
      });
    } catch (err) {
      setError(err.message);
      updateStream(cameraId, { state: 'failed', message: err.message });
    } finally {
      setLoading(false);
    }
  }, [cameraId, updateStream]);

  useEffect(() => {
    if (cameraId) start();
  }, [cameraId, start]);

  return { playback, loading, error, restart: start };
}
