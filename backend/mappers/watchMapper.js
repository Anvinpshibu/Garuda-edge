const { toFeatureLogJSON, toAlertMediaJSON } = require('../db/mappers');

function toPagination(page, limit, total) {
  return {
    page,
    limit,
    total,
    total_pages: limit > 0 ? Math.ceil(total / limit) : 0,
  };
}

function toWatchLogItem(log, media = null) {
  const item = {
    type: 'feature_log',
    ...toFeatureLogJSON(log),
  };

  if (media) {
    item.media = toAlertMediaJSON(media);
  }

  return item;
}

function toWatchAlertItem(media, featureLog = null) {
  const item = {
    type: 'alert',
    ...toAlertMediaJSON(media),
  };

  if (featureLog) {
    item.feature_log = toFeatureLogJSON(featureLog);
  }

  return item;
}

function toFeedItem(log, media = null) {
  return {
    type: media ? 'alert_event' : 'event',
    event_at: log.recordedAt,
    feature_log: toFeatureLogJSON(log),
    media: media ? toAlertMediaJSON(media) : null,
  };
}

function buildDashboardSummary(latest, stats, featureKeys) {
  const payload = latest?.payload || {};

  return {
    feature_keys: featureKeys,
    latest: latest ? toFeatureLogJSON(latest) : null,
    stats: {
      total: stats.total,
      warn_count: stats.warnCount,
      error_count: stats.errorCount,
    },
    metrics: {
      count: payload.count ?? payload.headcount ?? null,
      occupancy: payload.occupancy ?? null,
      density: payload.density ?? null,
      health_state: payload.health_state ?? payload.status ?? null,
      cpu_usage: payload.cpu_usage ?? null,
      memory_usage: payload.memory_usage ?? payload.ram_usage ?? null,
    },
    last_updated: latest?.recordedAt || null,
  };
}

function toWatchListResponse(items, pagination, summary = null) {
  const data = {
    items,
    pagination: toPagination(pagination.page, pagination.limit, pagination.total),
  };

  if (summary) {
    data.summary = summary;
  }

  return data;
}

function indexLogsForMedia(logs) {
  const byCorrelation = new Map();
  const byLogId = new Map();
  const byMediaId = new Map();

  for (const log of logs) {
    if (log.correlationId) byCorrelation.set(log.correlationId, log);
    byLogId.set(log.logId, log);

    const mediaId = log.payload?.media_id || log.payload?.mediaId;
    if (mediaId) byMediaId.set(mediaId, log);
  }

  return { byCorrelation, byLogId, byMediaId };
}

function resolveLogForMedia(media, index) {
  return (
    index.byMediaId.get(media.mediaId) ||
    index.byLogId.get(media.alertId) ||
    index.byCorrelation.get(media.alertId) ||
    null
  );
}

module.exports = {
  toPagination,
  toWatchLogItem,
  toWatchAlertItem,
  toFeedItem,
  buildDashboardSummary,
  toWatchListResponse,
  indexLogsForMedia,
  resolveLogForMedia,
};
