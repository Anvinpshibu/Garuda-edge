const prisma = require('../db/prisma');
const {
  parsePagination,
  parseDateRange,
  resolveScope,
  buildLogWhere,
  buildMediaWhere,
} = require('./watchQuery');

async function findLogsPaginated(query, user, options = {}) {
  const scope = resolveScope(query, user);
  const { page, limit, skip } = parsePagination(query);
  const dateRange = parseDateRange(query);
  const where = buildLogWhere({
    scope,
    featureKeys: options.featureKeys,
    featureKey: query.feature_key,
    dateRange,
    logLevel: query.log_level,
    payloadFilter: options.payloadFilter,
  });

  const [items, total] = await prisma.$transaction([
    prisma.featureLog.findMany({
      where,
      orderBy: { recordedAt: 'desc' },
      take: limit,
      skip,
    }),
    prisma.featureLog.count({ where }),
  ]);

  return { items, total, page, limit, scope };
}

async function findMediaPaginated(query, user, options = {}) {
  const scope = resolveScope(query, user);
  const { page, limit, skip } = parsePagination(query);
  const dateRange = parseDateRange(query);
  const where = buildMediaWhere({
    scope,
    dateRange,
    mediaType: query.media_type,
    alertId: query.alert_id,
    cameraId: query.camera_id,
  });

  const [items, total] = await prisma.$transaction([
    prisma.alertMedia.findMany({
      where,
      orderBy: { capturedAt: 'desc' },
      take: limit,
      skip,
    }),
    prisma.alertMedia.count({ where }),
  ]);

  return { items, total, page, limit, scope };
}

async function findLatestLog(query, user, featureKeys) {
  const scope = resolveScope(query, user);
  const dateRange = parseDateRange(query);

  return prisma.featureLog.findFirst({
    where: buildLogWhere({
      scope,
      featureKeys,
      featureKey: query.feature_key,
      dateRange,
    }),
    orderBy: { recordedAt: 'desc' },
  });
}

async function findMediaByIds(mediaIds, scope) {
  if (!mediaIds.length) return [];

  return prisma.alertMedia.findMany({
    where: {
      ...buildMediaWhere({ scope }),
      mediaId: { in: mediaIds },
    },
  });
}

async function findLogsForMedia(scope, mediaItems) {
  if (!mediaItems.length) return [];

  const alertIds = [...new Set(mediaItems.map((m) => m.alertId).filter(Boolean))];
  const mediaIds = mediaItems.map((m) => m.mediaId);
  const logIds = [...new Set(mediaItems.map((m) => m.alertId).filter((id) => id?.startsWith('log_')))];

  const orConditions = [
    ...(alertIds.length ? [{ correlationId: { in: alertIds } }] : []),
    ...(logIds.length ? [{ logId: { in: logIds } }] : []),
    ...mediaIds.map((mediaId) => ({
      payload: { path: ['media_id'], equals: mediaId },
    })),
  ];

  if (!orConditions.length) return [];

  return prisma.featureLog.findMany({
    where: {
      ...buildLogWhere({ scope }),
      OR: orConditions,
    },
    orderBy: { recordedAt: 'desc' },
  });
}

async function aggregateLogStats(query, user, featureKeys) {
  const scope = resolveScope(query, user);
  const dateRange = parseDateRange(query);
  const where = buildLogWhere({ scope, featureKeys, featureKey: query.feature_key, dateRange });

  const [total, warnCount, errorCount] = await prisma.$transaction([
    prisma.featureLog.count({ where }),
    prisma.featureLog.count({ where: { ...where, logLevel: 'warn' } }),
    prisma.featureLog.count({ where: { ...where, logLevel: 'error' } }),
  ]);

  return { total, warnCount, errorCount };
}

async function findFeedPaginated(query, user) {
  const scope = resolveScope(query, user);
  const { page, limit, skip } = parsePagination(query);
  const dateRange = parseDateRange(query);
  const where = buildLogWhere({ scope, dateRange, featureKey: query.feature_key });

  const [items, total] = await prisma.$transaction([
    prisma.featureLog.findMany({
      where,
      orderBy: { recordedAt: 'desc' },
      take: limit,
      skip,
    }),
    prisma.featureLog.count({ where }),
  ]);

  const mediaIds = items
    .map((item) => item.payload?.media_id || item.payload?.mediaId)
    .filter(Boolean);

  const mediaItems = await findMediaByIds(mediaIds, scope);
  const mediaById = new Map(mediaItems.map((m) => [m.mediaId, m]));

  return {
    items: items.map((log) => ({
      log,
      media: mediaById.get(log.payload?.media_id || log.payload?.mediaId) || null,
    })),
    total,
    page,
    limit,
    scope,
  };
}

module.exports = {
  findLogsPaginated,
  findMediaPaginated,
  findLatestLog,
  findMediaByIds,
  findLogsForMedia,
  aggregateLogStats,
  findFeedPaginated,
};
