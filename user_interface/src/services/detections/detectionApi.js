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

export const detectionApi = {
  getMeta: () => unwrap(api.get('/v1/detections/meta')),
  getStats: () => unwrap(api.get('/v1/detections/stats')),
  getEvents: (params) => unwrap(api.get('/v1/detections/events', { params })),
  getDiagnostics: () => unwrap(api.get('/v1/detections/diagnostics')),
  list: (params) => unwrap(api.get('/v1/detections', { params })),
  getById: (id) => unwrap(api.get(`/v1/detections/${id}`)),
  getSnapshot: (id) => unwrap(api.get(`/v1/detections/${id}/snapshot`)),
  escalate: (id) => unwrap(api.post(`/v1/detections/${id}/escalate`)),
  resolve: (id) => unwrap(api.post(`/v1/detections/${id}/resolve`)),
  track: (id) => unwrap(api.post(`/v1/detections/${id}/track`)),
  archive: (id) => unwrap(api.post(`/v1/detections/${id}/archive`)),
  invalidate: (id) => unwrap(api.post(`/v1/detections/${id}/invalidate`)),
  reprocess: (id) => unwrap(api.post(`/v1/detections/${id}/reprocess`)),
  captureSnapshot: (id) => unwrap(api.post(`/v1/detections/${id}/snapshot`)),
  linkIncident: (id, incidentId) => unwrap(api.patch(`/v1/detections/${id}/incident`, { incident_id: incidentId })),
};

export function normalizeDetection(raw) {
  if (!raw) return null;
  return {
    id: raw.detection_id,
    detectionId: raw.detection_id,
    cameraId: raw.camera_id,
    cameraName: raw.camera_name,
    location: raw.location,
    organizationId: raw.organization_id,
    branchId: raw.branch_id,
    edgeNodeId: raw.edge_node_id,
    type: raw.detection_type,
    severity: raw.severity,
    confidence: raw.confidence,
    status: raw.status,
    snapshotUrl: raw.snapshot_url,
    timeline: raw.timeline || [],
    detectedAt: raw.detected_at,
    resolvedAt: raw.resolved_at,
    pipelineId: raw.runtime_pipeline_id,
    incidentId: raw.incident_id,
    trackingId: raw.tracking_id,
    metadata: raw.metadata || {},
    boundingBoxes: raw.bounding_boxes || [],
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}
