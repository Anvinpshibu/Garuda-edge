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

export function normalizeRuntimeOverview(data = {}) {
  const runtimeStatus = data.runtime?.status || 'unknown';
  const stateMap = {
    running: 'running',
    idle: 'stopped',
    degraded: 'crashed',
  };

  return {
    runtime: {
      state: stateMap[runtimeStatus] || runtimeStatus,
      message: data.meta?.source || '',
      uptime_sec: data.runtime?.uptime_sec ?? 0,
      active_pipelines: data.runtime?.active_pipelines ?? 0,
      live_pipelines: data.runtime?.live_pipelines ?? 0,
      queue_depth: data.runtime?.queue_depth ?? 0,
      pipelines: data.pipelines || [],
      active_models: data.active_models || [],
    },
    health: data.health || null,
    metrics: data.metrics || null,
    recentEvents: data.recent_events || [],
  };
}

export const runtimeApi = {
  getOverview: (params) => unwrap(api.get('/v1/runtime/overview', { params })),
  getHealth: (params) => unwrap(api.get('/v1/runtime/health', { params })),
  getMetrics: (params) => unwrap(api.get('/v1/runtime/metrics', { params })),
  getDiagnostics: () => unwrap(api.get('/v1/runtime/diagnostics')),
  getPipelines: () => unwrap(api.get('/v1/runtime/pipelines')),
  getLogs: (params) => unwrap(api.get('/v1/runtime/logs', { params })),
  getEvents: (params) => unwrap(api.get('/v1/runtime/events', { params })),

  restartRuntime: () => unwrap(api.post('/v1/runtime/restart')),
  stopRuntime: () => unwrap(api.post('/v1/runtime/stop')),
  startRuntime: () => unwrap(api.post('/v1/runtime/start')),
  recoverRuntime: () => unwrap(api.post('/v1/runtime/recover')),

  restartPipeline: (id) => unwrap(api.post(`/v1/runtime/pipelines/${id}/restart`)),
  stopPipeline: (id) => unwrap(api.post(`/v1/runtime/pipelines/${id}/stop`)),
  startPipeline: (id) => unwrap(api.post(`/v1/runtime/pipelines/${id}/start`)),
};

export default runtimeApi;
