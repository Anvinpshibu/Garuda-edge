import api from '@/api/axiosInstance';
import { getStoredAccessToken } from '@/services/auth/authStorage';
import { resolveAssetUrl } from '@/lib/edgeUrls';

function unwrap(response) {
  const payload = response.data;
  if (payload?.success === false) {
    const err = new Error(payload.error?.message || 'Request failed');
    err.code = payload.error?.code;
    throw err;
  }
  return payload?.data ?? payload;
}

export const streamApi = {
  list: () => unwrap(api.get('/v1/streams')),
  getPlayback: (cameraId) => unwrap(api.get(`/v1/streams/${cameraId}/playback`)),
  getStatus: (cameraId) => unwrap(api.get(`/v1/streams/${cameraId}/status`)),
  start: (cameraId) => unwrap(api.post(`/v1/streams/${cameraId}/start`)),
  stop: (cameraId) => unwrap(api.post(`/v1/streams/${cameraId}/stop`)),
  restart: (cameraId) => unwrap(api.post(`/v1/streams/${cameraId}/restart`)),
  getDiagnostics: (cameraId) => unwrap(api.get(`/v1/streams/${cameraId}/diagnostics`)),
  snapshot: (cameraId) => unwrap(api.post(`/v1/streams/${cameraId}/snapshot`)),
};

export function resolveHlsUrl(relativePath) {
  return resolveAssetUrl(relativePath);
}

export function hlsXhrSetup(xhr) {
  const token = getStoredAccessToken();
  if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
}
