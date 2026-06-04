const prisma = require('../db/prisma');
const { scopeWhere } = require('../db/scope');

async function create(data) {
  return prisma.featureLog.create({ data });
}

async function findByLogId(logId) {
  return prisma.featureLog.findUnique({ where: { logId } });
}

async function findByLogIdScoped(logId, scope) {
  return prisma.featureLog.findFirst({
    where: {
      logId,
      ...scopeWhere(scope),
    },
  });
}

async function updateByLogId(logId, scope, data) {
  const existing = await findByLogIdScoped(logId, scope);
  if (!existing) return null;

  return prisma.featureLog.update({
    where: { logId },
    data,
  });
}

async function findMany(scope, filters = {}) {
  const { featureKey, logLevel, correlationId, limit = 100, offset = 0 } = filters;

  return prisma.featureLog.findMany({
    where: {
      ...scopeWhere(scope),
      ...(featureKey ? { featureKey } : {}),
      ...(logLevel ? { logLevel } : {}),
      ...(correlationId ? { correlationId } : {}),
    },
    orderBy: { recordedAt: 'desc' },
    take: limit,
    skip: offset,
  });
}

async function deleteOlderThan(cutoffDate, scope) {
  return prisma.featureLog.deleteMany({
    where: {
      ...scopeWhere(scope),
      recordedAt: { lt: cutoffDate },
    },
  });
}

module.exports = {
  create,
  findByLogId,
  findByLogIdScoped,
  updateByLogId,
  findMany,
  deleteOlderThan,
};
