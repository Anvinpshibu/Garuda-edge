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

export const alertApi = {
  getOverview: () => unwrap(api.get('/v1/alerts/overview')),
  getMeta: () => unwrap(api.get('/v1/alerts/meta')),
  getEvents: (params) => unwrap(api.get('/v1/alerts/events', { params })),
  getDiagnostics: () => unwrap(api.get('/v1/alerts/diagnostics')),
  listAlerts: (params) => unwrap(api.get('/v1/alerts/alerts', { params })),
  getAlert: (id) => unwrap(api.get(`/v1/alerts/alerts/${id}`)),
  acknowledgeAlert: (id) => unwrap(api.post(`/v1/alerts/alerts/${id}/acknowledge`)),
  resolveAlert: (id) => unwrap(api.post(`/v1/alerts/alerts/${id}/resolve`)),
  escalateAlert: (id) => unwrap(api.post(`/v1/alerts/alerts/${id}/escalate`)),
  suppressAlert: (id) => unwrap(api.post(`/v1/alerts/alerts/${id}/suppress`)),
  archiveAlert: (id) => unwrap(api.post(`/v1/alerts/alerts/${id}/archive`)),
  addAlertNote: (id, body) => unwrap(api.post(`/v1/alerts/alerts/${id}/notes`, { body })),
  listIncidents: (params) => unwrap(api.get('/v1/alerts/incidents', { params })),
  getIncident: (id) => unwrap(api.get(`/v1/alerts/incidents/${id}`)),
  createIncident: (body) => unwrap(api.post('/v1/alerts/incidents', body)),
  investigateIncident: (id) => unwrap(api.post(`/v1/alerts/incidents/${id}/investigate`)),
  escalateIncident: (id) => unwrap(api.post(`/v1/alerts/incidents/${id}/escalate`)),
  resolveIncident: (id) => unwrap(api.post(`/v1/alerts/incidents/${id}/resolve`)),
  closeIncident: (id) => unwrap(api.post(`/v1/alerts/incidents/${id}/close`)),
  addIncidentNote: (id, body) => unwrap(api.post(`/v1/alerts/incidents/${id}/notes`, { body })),
};

export function normalizeAlert(raw) {
  if (!raw) return null;
  return {
    id: raw.alert_id,
    alertId: raw.alert_id,
    incidentId: raw.incident_id,
    detectionId: raw.detection_id,
    cameraId: raw.camera_id,
    cameraName: raw.camera_name,
    location: raw.location,
    severity: raw.severity,
    status: raw.status,
    title: raw.title,
    message: raw.message,
    triggeredAt: raw.triggered_at,
    acknowledgedAt: raw.acknowledged_at,
    acknowledgedBy: raw.acknowledged_by,
    resolvedAt: raw.resolved_at,
    assignedTo: raw.assigned_to,
    timeline: raw.timeline || [],
    notes: raw.notes || [],
    playbackReference: raw.playback_reference,
    metadata: raw.metadata || {},
  };
}

export function normalizeIncident(raw) {
  if (!raw) return null;
  return {
    id: raw.incident_id,
    incidentId: raw.incident_id,
    title: raw.title,
    description: raw.description,
    status: raw.status,
    severity: raw.severity,
    detectionIds: raw.detection_ids || [],
    alertIds: raw.alert_ids || [],
    cameraIds: raw.camera_ids || [],
    assignedTo: raw.assigned_to,
    openedAt: raw.opened_at,
    resolvedAt: raw.resolved_at,
    closedAt: raw.closed_at,
    timeline: raw.timeline || [],
    notes: raw.notes || [],
    playbackReference: raw.playback_reference,
    metadata: raw.metadata || {},
    createdBy: raw.created_by,
  };
}
