const { randomBytes } = require('crypto');

function generateEdgeId(prefix) {
  return `${prefix}_${Date.now()}_${randomBytes(4).toString('hex')}`;
}

function generateLogId() {
  return generateEdgeId('log');
}

function generateMediaId() {
  return generateEdgeId('media');
}

function generateIncidentId() {
  return generateEdgeId('inc');
}

function generateTimelineId() {
  return generateEdgeId('evt');
}

module.exports = {
  generateEdgeId,
  generateLogId,
  generateMediaId,
  generateIncidentId,
  generateTimelineId,
};
