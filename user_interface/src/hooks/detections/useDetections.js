import { useCallback, useEffect, useState } from 'react';
import { detectionApi, normalizeDetection } from '@/services/detections/detectionApi';
import useDetectionStore, { initDetectionRealtime, teardownDetectionRealtime } from '@/store/useDetectionStore';

export function useDetections() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const filters = useDetectionStore((s) => s.filters);
  const setDetections = useDetectionStore((s) => s.setDetections);
  const setStats = useDetectionStore((s) => s.setStats);
  const setMeta = useDetectionStore((s) => s.setMeta);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [listData, statsData, metaData, eventsData] = await Promise.all([
        detectionApi.list({
          search: filters.search || undefined,
          detection_type: filters.detection_type || undefined,
          severity: filters.severity || undefined,
          status: filters.status || undefined,
          camera_id: filters.camera_id || undefined,
          limit: 100,
        }),
        detectionApi.getStats(),
        detectionApi.getMeta(),
        detectionApi.getEvents({ limit: 50 }),
      ]);
      setDetections((listData.detections || []).map(normalizeDetection));
      setStats(statsData);
      setMeta(metaData);
      useDetectionStore.setState({ events: eventsData.events || [] });
    } catch (err) {
      setError(err.message || 'Failed to load detections');
    } finally {
      setLoading(false);
    }
  }, [filters, setDetections, setStats, setMeta]);

  useEffect(() => {
    initDetectionRealtime();
    return () => teardownDetectionRealtime();
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { loading, error, refetch: fetchAll };
}

export function useDetectionDetail(detectionId) {
  const [detection, setDetection] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!detectionId) return;
    setLoading(true);
    detectionApi.getById(detectionId)
      .then((data) => setDetection(normalizeDetection(data.detection)))
      .finally(() => setLoading(false));
  }, [detectionId]);

  return { detection, loading };
}
