import { useMemo } from 'react';
import useMonitoringStore from '@/store/useMonitoringStore';

export function useLiveOverlay(cameraId) {
  const overlay = useMonitoringStore((s) => s.overlayByCamera[cameraId]);
  const metrics = useMonitoringStore((s) => s.inferenceMetricsByCamera[cameraId]);
  const inferenceActive = useMonitoringStore((s) => s.inferenceActiveByCamera[cameraId]);

  return useMemo(
    () => ({
      overlay: overlay?.overlay || null,
      metrics,
      inferenceActive: !!inferenceActive,
      timestamp: overlay?.timestamp,
    }),
    [overlay, metrics, inferenceActive]
  );
}

export default useLiveOverlay;
