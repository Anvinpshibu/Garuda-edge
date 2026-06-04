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

export const healthApi = {
  getOverview: () => unwrap(api.get('/v1/health/overview')),
  getMetrics: () => unwrap(api.get('/v1/health/metrics')),
  getServices: () => unwrap(api.get('/v1/health/services')),
  getTimeline: (params) => unwrap(api.get('/v1/health/timeline', { params })),
  getAlerts: () => unwrap(api.get('/v1/health/alerts')),
  getRecovery: () => unwrap(api.get('/v1/health/recovery')),
  getDiagnostics: () => unwrap(api.get('/v1/health/diagnostics')),
  runSelfTest: () => unwrap(api.post('/v1/health/diagnostics/self-test')),
  triggerRecovery: (body) => unwrap(api.post('/v1/health/recovery/trigger', body)),
  restartService: (serviceId) => unwrap(api.post(`/v1/health/services/${serviceId}/restart`)),
  getLogs: (params) => unwrap(api.get('/v1/health/logs', { params })),
};

export function normalizeEdge(raw) {
  if (!raw) return null;
  return {
    edgeNodeId: raw.edge_node_id,
    branchId: raw.branch_id,
    organizationId: raw.organization_id,
    healthState: raw.health_state,
    cpuUsage: raw.cpu_usage,
    gpuUsage: raw.gpu_usage,
    ramUsage: raw.ram_usage,
    diskUsage: raw.disk_usage,
    storageUsage: raw.storage_usage,
    temperature: raw.temperature,
    runtimeUptime: raw.runtime_uptime,
    runtimeUptimeLabel: raw.runtime_uptime_label,
    serviceStatus: raw.service_status || {},
    networkStatus: raw.network_status,
    recoveryEvents: raw.recovery_events || [],
    recoveryState: raw.recovery_state,
    cameras: raw.cameras,
    generatedAt: raw.generated_at,
    metadata: raw.metadata || {},
  };
}
