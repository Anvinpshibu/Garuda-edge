const prisma = require('../db/prisma');
const { scopeWhere } = require('../db/scope');

async function create(data) {
  return prisma.alertMedia.create({ data });
}

async function findByMediaId(mediaId) {
  return prisma.alertMedia.findUnique({ where: { mediaId } });
}

async function findMany(scope, filters = {}) {
  const { alertId, cameraId, mediaType, limit = 100, offset = 0 } = filters;

  return prisma.alertMedia.findMany({
    where: {
      ...scopeWhere(scope),
      ...(alertId ? { alertId } : {}),
      ...(cameraId ? { cameraId } : {}),
      ...(mediaType ? { mediaType } : {}),
    },
    orderBy: { capturedAt: 'desc' },
    take: limit,
    skip: offset,
  });
}

async function updateByMediaId(mediaId, data) {
  return prisma.alertMedia.update({
    where: { mediaId },
    data,
  });
}

async function deleteByMediaId(mediaId) {
  return prisma.alertMedia.delete({ where: { mediaId } });
}

module.exports = {
  create,
  findByMediaId,
  findMany,
  updateByMediaId,
  deleteByMediaId,
};
