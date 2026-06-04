const prisma = require('../db/prisma');

async function findScoped(scope, userId = null) {
  return prisma.edgeSettings.findFirst({
    where: {
      organizationId: scope.organizationId,
      branchId: scope.branchId,
      edgeNodeId: scope.edgeNodeId,
      userId: userId || null,
    },
  });
}

async function upsertScoped(scope, userId, settings) {
  const uid = userId || null;
  const existing = await findScoped(scope, uid);

  if (existing) {
    return prisma.edgeSettings.update({
      where: { id: existing.id },
      data: { settings },
    });
  }

  return prisma.edgeSettings.create({
    data: {
      organizationId: scope.organizationId,
      branchId: scope.branchId,
      edgeNodeId: scope.edgeNodeId,
      userId: uid,
      settings,
    },
  });
}

module.exports = {
  findScoped,
  upsertScoped,
};
