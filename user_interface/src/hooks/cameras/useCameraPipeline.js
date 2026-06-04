import { useCallback, useState } from 'react';
import { pipelineApi } from '@/services/pipeline/pipelineApi';

export function useCameraPipeline() {
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const runAction = useCallback(async (cameraId, action) => {
    setBusyId(cameraId);
    setError(null);
    try {
      if (action === 'start') return await pipelineApi.start(cameraId);
      if (action === 'stop') return await pipelineApi.stop(cameraId);
      if (action === 'restart') return await pipelineApi.restart(cameraId);
      throw new Error(`Unknown pipeline action: ${action}`);
    } catch (err) {
      setError(err.message || 'Pipeline action failed');
      throw err;
    } finally {
      setBusyId(null);
    }
  }, []);

  return {
    busyId,
    error,
    startPipeline: (cameraId) => runAction(cameraId, 'start'),
    stopPipeline: (cameraId) => runAction(cameraId, 'stop'),
    restartPipeline: (cameraId) => runAction(cameraId, 'restart'),
  };
}
