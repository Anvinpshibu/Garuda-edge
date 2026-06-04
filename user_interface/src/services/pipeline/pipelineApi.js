import api from '@/api/axiosInstance';

function unwrap(response) {
  const payload = response.data;
  if (payload?.success === false) {
    const err = new Error(payload.error?.message || 'Request failed');
    err.code = payload.error?.code;
    throw err;
  }
  return payload?.data ?? payload;
}

export const pipelineApi = {
  getStatus: () => unwrap(api.get('/pipeline/status')),
  getDiagnostics: (cameraId) => unwrap(api.get(`/pipeline/diagnostics/${cameraId}`)),
  start: (cameraId, body = {}) => unwrap(api.post('/pipeline/start', { camera_id: cameraId, ...body })),
  stop: (cameraId) => unwrap(api.post('/pipeline/stop', { camera_id: cameraId })),
  restart: (cameraId) => unwrap(api.post('/pipeline/restart', { camera_id: cameraId })),
};
