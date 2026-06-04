import api from '@/api/axiosInstance';
import { resolveSnapshotUrl as resolveSnapshot } from '@/lib/edgeUrls';

function unwrap(response) {
  const payload = response.data;
  if (payload?.success === false) {
    const err = new Error(payload.error?.message || 'Request failed');
    err.code = payload.error?.code;
    throw err;
  }
  return payload?.data ?? payload;
}

export const inferenceApi = {
  getStatus: () => unwrap(api.get('/v1/inference/status')),
  getOverlay: (cameraId) => unwrap(api.get(`/v1/inference/pipelines/${cameraId}/overlay`)),
  getDiagnostics: (cameraId) => unwrap(api.get(`/v1/inference/pipelines/${cameraId}/diagnostics`)),
  startPipeline: (cameraId) => unwrap(api.post(`/v1/inference/pipelines/${cameraId}/start`)),
  stopPipeline: (cameraId) => unwrap(api.post(`/v1/inference/pipelines/${cameraId}/stop`)),
};

export function resolveSnapshotUrl(path) {
  return resolveSnapshot(path);
}
