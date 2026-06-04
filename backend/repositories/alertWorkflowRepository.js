const prisma = require('../db/prisma');
const { scopeWhere } = require('../db/scope');
const featureLogRepo = require('./featureLogRepository');

async function findMediaByRef(alertRef, scope) {
  const scoped = scopeWhere(scope);

  let media = await prisma.alertMedia.findFirst({
    where: { mediaId: alertRef, ...scoped },
  });

  if (!media) {
    media = await prisma.alertMedia.findFirst({
      where: { alertId: alertRef, ...scoped },
    });
  }

  return media;
}

async function resolveAlertReference(alertRef, scope) {
  let media = await findMediaByRef(alertRef, scope);
  let log = null;

  if (media?.alertId) {
    log = await featureLogRepo.findByLogIdScoped(media.alertId, scope);
  }

  if (!log) {
    log = await featureLogRepo.findByLogIdScoped(alertRef, scope);
  }

  if (!media && log) {
    media = await prisma.alertMedia.findFirst({
      where: { alertId: log.logId, ...scopeWhere(scope) },
      orderBy: { capturedAt: 'desc' },
    });
  }

  if (!log && !media) {
    const err = new Error('Alert not found');
    err.statusCode = 404;
    err.code = 'ALERT_NOT_FOUND';
    throw err;
  }

  return { media, log };
}

async function updateMediaMetadata(mediaId, scope, metadata) {
  const existing = await prisma.alertMedia.findFirst({
    where: { mediaId, ...scopeWhere(scope) },
  });
  if (!existing) return null;

  return prisma.alertMedia.update({
    where: { mediaId },
    data: { metadata },
  });
}

async function findIncidentsPaginated(scope, { page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;
  const where = {
    ...scopeWhere(scope),
    featureKey: 'incident',
  };

  const [items, total] = await prisma.$transaction([
    prisma.featureLog.findMany({
      where,
      orderBy: { recordedAt: 'desc' },
      take: limit,
      skip,
    }),
    prisma.featureLog.count({ where }),
  ]);

  return { items, total, page, limit };
}

module.exports = {
  findMediaByRef,
  resolveAlertReference,
  updateMediaMetadata,
  findIncidentsPaginated,
};
