const { scopeWhere, resolveScope } = require('../db/scopeResolver');

const WATCH_FEATURE_KEYS = Object.freeze({
  headcount: ['headcount'],
  crowd: ['crowd', 'crowd_analytics', 'occupancy'],
  deviceHealth: ['device-health', 'runtime-health'],
  alerts: [
    'alert',
    'crowd_alert',
    'intrusion',
    'smoke',
    'detection',
    'fire',
    'weapon',
    'loitering',
  ],
  incidents: ['incident'],
});

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function parsePagination(query = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT));
  return { page, limit, skip: (page - 1) * limit };
}

function parseDateRange(query = {}) {
  const range = {};

  if (query.start_date) {
    const start = new Date(query.start_date);
    if (Number.isNaN(start.getTime())) {
      throw invalidQuery('start_date must be a valid ISO8601 date');
    }
    range.gte = start;
  }

  if (query.end_date) {
    const end = new Date(query.end_date);
    if (Number.isNaN(end.getTime())) {
      throw invalidQuery('end_date must be a valid ISO8601 date');
    }
    range.lte = end;
  }

  return Object.keys(range).length ? range : null;
}

function invalidQuery(message) {
  const err = new Error(message);
  err.statusCode = 400;
  err.code = 'INVALID_QUERY';
  return err;
}

function buildLogWhere({ scope, featureKeys, featureKey, dateRange, logLevel, payloadFilter }) {
  const where = {
    ...scopeWhere(scope),
  };

  if (featureKey) {
    where.featureKey = featureKey;
  } else if (featureKeys?.length) {
    where.featureKey = { in: featureKeys };
  }

  if (dateRange) {
    where.recordedAt = dateRange;
  }

  if (logLevel) {
    where.logLevel = logLevel;
  }

  if (payloadFilter) {
    where.payload = payloadFilter;
  }

  return where;
}

function buildMediaWhere({ scope, dateRange, mediaType, alertId, cameraId }) {
  const where = {
    ...scopeWhere(scope),
  };

  if (dateRange) {
    where.capturedAt = dateRange;
  }

  if (mediaType) {
    where.mediaType = mediaType;
  }

  if (alertId) {
    where.alertId = alertId;
  }

  if (cameraId) {
    where.cameraId = cameraId;
  }

  return where;
}

module.exports = {
  WATCH_FEATURE_KEYS,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  parsePagination,
  parseDateRange,
  resolveScope,
  buildLogWhere,
  buildMediaWhere,
  invalidQuery,
};
