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

export const cameraApi = {
  list: (params) => unwrap(api.get('/cameras', { params: { include_pipeline: 'true', ...params } })),
  getById: (id) => unwrap(api.get(`/cameras/${id}`, { params: { include_pipeline: 'true' } })),
  create: (body) => unwrap(api.post('/cameras', body)),
  update: (id, body) => unwrap(api.patch(`/cameras/${id}`, body)),
  delete: (id) => unwrap(api.delete(`/cameras/${id}`)),
  getDetections: (id, params) => unwrap(api.get(`/cameras/${id}/detections`, { params })),
};

export function normalizeCamera(raw) {
  if (!raw) return null;

  const pipeline = raw.pipeline || null;
  let status = raw.status || 'offline';

  if (pipeline?.state === 'live') status = 'online';
  else if (pipeline?.state === 'reconnecting') status = 'reconnecting';
  else if (pipeline?.state === 'failed') status = 'error';
  else if (pipeline?.state === 'connecting') status = 'reconnecting';

  return {
    id: raw.camera_id,
    cameraId: raw.camera_id,
    organizationId: raw.organization_id,
    branchId: raw.branch_id,
    edgeNodeId: raw.edge_node_id,
    name: raw.camera_name,
    rtspUrl: raw.rtsp_url,
    ipAddress: raw.ip_address,
    location: raw.location,
    zone: raw.zone || 'default',
    status,
    enabled: raw.enabled ?? raw.is_active ?? true,
    health: raw.health || {
      score: pipeline?.health === 'healthy' ? 90 : pipeline?.health === 'degraded' ? 55 : 20,
      latencyMs: pipeline?.latency_ms,
      fps: pipeline?.inference_fps,
      message: pipeline ? `Pipeline ${pipeline.state}` : raw.status,
      lastCheckAt: pipeline?.last_inference_at,
    },
    pipeline,
    latestDetections: raw.latest_detections || [],
    model: raw.model,
    firmware: raw.firmware,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

export function toCameraPayload(form) {
  return {
    camera_name: form.name,
    rtsp_url: form.rtspUrl || null,
    ip_address: form.ipAddress || null,
    location: form.location || '',
    zone: form.zone || 'default',
    enabled: form.enabled !== false,
    organization_id: form.organizationId,
    branch_id: form.branchId,
    edge_node_id: form.edgeNodeId,
  };
}
