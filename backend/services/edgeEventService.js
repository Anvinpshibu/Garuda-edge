const featureLogRepo = require('../repositories/featureLogRepository');
const { generateLogId } = require('../utils/edgeIds');
const { ingestionError } = require('../utils/ingestionErrors');

function normalizePayload(payload) {
  if (payload == null) return {};
  if (typeof payload === 'object' && !Array.isArray(payload)) return payload;
  throw ingestionError('payload must be a JSON object', 400, 'INVALID_PAYLOAD');
}

function buildFeatureLogRecord(input) {
  const organizationId = input.organization_id || input.organizationId;
  const branchId = input.branch_id || input.branchId;
  const edgeNodeId = input.edge_node_id || input.edgeNodeId;

  if (!organizationId || !branchId || !edgeNodeId) {
    throw ingestionError('organization_id, branch_id, and edge_node_id are required', 400, 'SCOPE_REQUIRED');
  }

  if (!input.feature_key && !input.featureKey) {
    throw ingestionError('feature_key is required', 400, 'FEATURE_KEY_REQUIRED');
  }

  if (!input.message) {
    throw ingestionError('message is required', 400, 'MESSAGE_REQUIRED');
  }

  return {
    logId: input.log_id || input.logId || generateLogId(),
    organizationId,
    branchId,
    edgeNodeId,
    featureKey: input.feature_key || input.featureKey,
    logLevel: input.log_level || input.logLevel || 'info',
    message: input.message,
    payload: normalizePayload(input.payload),
    source: input.source || 'edge.ingest',
    correlationId: input.correlation_id || input.correlationId || null,
    ...(input.recorded_at || input.recordedAt
      ? { recordedAt: new Date(input.recorded_at || input.recordedAt) }
      : {}),
  };
}

async function ingestEvent(input) {
  const record = buildFeatureLogRecord(input);
  const created = await featureLogRepo.create(record);
  return created;
}

module.exports = {
  ingestEvent,
  buildFeatureLogRecord,
  normalizePayload,
};
