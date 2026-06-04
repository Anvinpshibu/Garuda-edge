const watchRepo = require('../repositories/watchRepository');
const { WATCH_FEATURE_KEYS } = require('../repositories/watchQuery');
const {
  toWatchLogItem,
  toWatchAlertItem,
  toFeedItem,
  buildDashboardSummary,
  toWatchListResponse,
  indexLogsForMedia,
  resolveLogForMedia,
} = require('../mappers/watchMapper');

async function getFeatureView(query, user, featureKeys, { includeSummary = true } = {}) {
  const [result, latest, stats] = await Promise.all([
    watchRepo.findLogsPaginated(query, user, { featureKeys }),
    includeSummary ? watchRepo.findLatestLog(query, user, featureKeys) : null,
    includeSummary ? watchRepo.aggregateLogStats(query, user, featureKeys) : null,
  ]);

  const items = result.items.map((log) => toWatchLogItem(log));
  const summary =
    includeSummary && stats
      ? buildDashboardSummary(latest, stats, featureKeys)
      : null;

  return toWatchListResponse(items, result, summary);
}

async function getHeadcount(query, user) {
  return getFeatureView(query, user, WATCH_FEATURE_KEYS.headcount);
}

async function getCrowd(query, user) {
  return getFeatureView(query, user, WATCH_FEATURE_KEYS.crowd);
}

async function getDeviceHealth(query, user) {
  return getFeatureView(query, user, WATCH_FEATURE_KEYS.deviceHealth);
}

async function getIncidents(query, user) {
  return getFeatureView(query, user, WATCH_FEATURE_KEYS.incidents, { includeSummary: false });
}

async function getLatest(query, user) {
  const result = await watchRepo.findLogsPaginated(query, user, {});
  const items = result.items.map((log) => toWatchLogItem(log));
  return toWatchListResponse(items, result);
}

async function getAlerts(query, user) {
  const [mediaResult, logResult] = await Promise.all([
    watchRepo.findMediaPaginated(query, user),
    watchRepo.findLogsPaginated(query, user, { featureKeys: WATCH_FEATURE_KEYS.alerts }),
  ]);

  const relatedLogs = await watchRepo.findLogsForMedia(mediaResult.scope, mediaResult.items);
  const logIndex = indexLogsForMedia([...relatedLogs, ...logResult.items]);

  const mediaItems = mediaResult.items.map((media) =>
    toWatchAlertItem(media, resolveLogForMedia(media, logIndex))
  );

  if (mediaItems.length > 0) {
    return toWatchListResponse(mediaItems, mediaResult);
  }

  const fallbackItems = logResult.items.map((log) => toWatchLogItem(log));
  return toWatchListResponse(fallbackItems, logResult);
}

async function getFeed(query, user) {
  const result = await watchRepo.findFeedPaginated(query, user);
  const items = result.items.map(({ log, media }) => toFeedItem(log, media));
  return toWatchListResponse(items, result);
}

module.exports = {
  getHeadcount,
  getCrowd,
  getDeviceHealth,
  getAlerts,
  getIncidents,
  getLatest,
  getFeed,
  WATCH_FEATURE_KEYS,
};
