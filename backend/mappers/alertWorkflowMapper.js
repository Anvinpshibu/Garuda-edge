const { toFeatureLogJSON, toAlertMediaJSON } = require('../db/mappers');

const DEFAULT_WORKFLOW = {
  state: 'active',
  severity: null,
  assigned_to: null,
  assigned_operator_id: null,
  incident_id: null,
  false_positive: false,
};

function extractWorkflow(payload = {}, metadata = {}) {
  const fromPayload = payload.workflow || {};
  const fromMeta = metadata.workflow || {};
  return {
    ...DEFAULT_WORKFLOW,
    ...fromMeta,
    ...fromPayload,
    state: fromPayload.state || fromMeta.state || payload.status || metadata.status || 'active',
    severity: fromPayload.severity || fromMeta.severity || metadata.severity || null,
  };
}

function extractTimeline(payload = {}) {
  return Array.isArray(payload.timeline) ? payload.timeline : [];
}

function extractNotes(payload = {}) {
  return Array.isArray(payload.notes) ? payload.notes : [];
}

function toAlertWorkflowResponse({ media, log }) {
  const payload = log?.payload || {};
  const metadata = media?.metadata || {};
  const workflow = extractWorkflow(payload, metadata);

  return {
    alert_id: media?.mediaId || log?.logId,
    media_id: media?.mediaId || null,
    log_id: log?.logId || media?.alertId || null,
    workflow,
    timeline: extractTimeline(payload),
    notes: extractNotes(payload),
    feature_log: log ? toFeatureLogJSON(log) : null,
    media: media ? toAlertMediaJSON(media) : null,
  };
}

function toIncidentJSON(log) {
  const payload = log.payload || {};
  return {
    id: log.logId,
    incident_id: log.logId,
    title: payload.title || log.message,
    description: payload.description || '',
    severity: payload.severity || 'medium',
    status: payload.status || payload.incident_status || 'open',
    assigned_to: payload.assigned_to || null,
    alert_ids: payload.alert_ids || [],
    notes: payload.notes || [],
    opened_at: log.recordedAt,
    created_at: log.createdAt,
    organization_id: log.organizationId,
    branch_id: log.branchId,
    edge_node_id: log.edgeNodeId,
  };
}

module.exports = {
  DEFAULT_WORKFLOW,
  extractWorkflow,
  extractTimeline,
  extractNotes,
  toAlertWorkflowResponse,
  toIncidentJSON,
};
