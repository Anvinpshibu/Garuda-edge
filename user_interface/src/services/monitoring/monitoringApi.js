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

export const monitoringApi = {
  getState: (params) => unwrap(api.get('/v1/monitoring/state', { params })),
  getEvents: (params) => unwrap(api.get('/v1/monitoring/events', { params })),
  listSessions: () => unwrap(api.get('/v1/monitoring/sessions')),
  createSession: (body) => unwrap(api.post('/v1/monitoring/sessions', body)),
  updateSession: (id, body) => unwrap(api.patch(`/v1/monitoring/sessions/${id}`, body)),
  deleteSession: (id) => unwrap(api.delete(`/v1/monitoring/sessions/${id}`)),
  getDiagnostics: (cameraId) => unwrap(api.get(`/v1/monitoring/streams/${cameraId}/diagnostics`)),
  triggerSnapshot: (cameraId) => unwrap(api.post(`/v1/monitoring/streams/${cameraId}/snapshot`)),
};

export function normalizeStream(raw) {
  if (!raw) return null;
  return {
    cameraId: raw.camera_id,
    cameraName: raw.camera_name,
    location: raw.location,
    groupId: raw.group_id,
    state: raw.state,
    healthScore: raw.health_score ?? 0,
    latencyMs: raw.latency_ms,
    fps: raw.fps,
    message: raw.message,
    analyticsEnabled: raw.analytics_enabled,
    hlsUrl: raw.hls_url,
    hlsReady: raw.hls_ready,
    lastUpdated: raw.last_updated,
  };
}

export function normalizeMonitoringState(raw) {
  if (!raw) return null;
  return {
    scope: raw.scope,
    runtime: raw.runtime,
    streamStats: raw.stream_stats,
    streams: (raw.streams || []).map(normalizeStream),
    cameras: raw.cameras || [],
    groups: raw.groups || [],
    recentEvents: raw.recent_events || [],
    layoutModes: raw.layout_modes || [],
    streamStates: raw.stream_states || [],
  };
}
