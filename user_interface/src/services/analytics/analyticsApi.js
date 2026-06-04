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

export const analyticsApi = {
  getOverview: () => unwrap(api.get('/v1/analytics/overview')),
  getMeta: () => unwrap(api.get('/v1/analytics/meta')),
  getKpis: () => unwrap(api.get('/v1/analytics/kpis')),
  getTrends: (params) => unwrap(api.get('/v1/analytics/trends', { params })),
  listMetrics: (params) => unwrap(api.get('/v1/analytics/metrics', { params })),
  getTimeline: (params) => unwrap(api.get('/v1/analytics/timeline', { params })),
  getCameraAnalytics: () => unwrap(api.get('/v1/analytics/cameras')),
  getBranchAnalytics: () => unwrap(api.get('/v1/analytics/branch')),
  getEdgeAnalytics: () => unwrap(api.get('/v1/analytics/edge')),
  getRealtime: () => unwrap(api.get('/v1/analytics/realtime')),
  getEvents: (params) => unwrap(api.get('/v1/analytics/events', { params })),
  getDiagnostics: () => unwrap(api.get('/v1/analytics/diagnostics')),
  getConfig: () => unwrap(api.get('/v1/analytics/config')),
  patchConfig: (body) => unwrap(api.patch('/v1/analytics/config', body)),
};

export function normalizeMetric(raw) {
  if (!raw) return null;
  return {
    id: raw.analytics_id,
    analyticsId: raw.analytics_id,
    organizationId: raw.organization_id,
    branchId: raw.branch_id,
    edgeNodeId: raw.edge_node_id,
    cameraId: raw.camera_id,
    analyticsType: raw.analytics_type,
    metricName: raw.metric_name,
    metricValue: raw.metric_value,
    aggregationWindow: raw.aggregation_window,
    timeBucket: raw.time_bucket,
    generatedAt: raw.generated_at,
    metadata: raw.metadata || {},
    trendData: raw.trend_data || [],
    heatmapReference: raw.heatmap_reference,
  };
}

export function normalizeCameraAnalytics(raw) {
  return {
    cameraId: raw.camera_id,
    cameraName: raw.camera_name,
    location: raw.location,
    status: raw.status,
    analyticsEnabled: raw.analytics_enabled,
    detections24h: raw.detections_24h,
    alerts24h: raw.alerts_24h,
    avgConfidence: raw.avg_confidence,
    occupancyPct: raw.occupancy_pct,
  };
}
