const { randomUUID } = require('crypto');
const prisma = require('../db/prisma');
const { resolveScope } = require('../db/scopeResolver');

function resolveCameraScope(user, query = {}) {
  return resolveScope(query, user);
}

async function findAll(scope, filters = {}) {
  const search = (filters.search || '').trim().toLowerCase();
  const statusFilter = filters.status ? filters.status.toUpperCase() : null;

  const rows = await prisma.$queryRaw`
    SELECT id, name, description, "rtspUrl", "ipAddress", location,
           "organizationId", "departmentId", "edgeNodeId", status::text AS status,
           model, firmware, "isActive", "createdAt", "updatedAt", "userId"
    FROM cameras
    WHERE "organizationId" = ${scope.organizationId}
      AND "departmentId" = ${scope.branchId}
      AND "edgeNodeId" = ${scope.edgeNodeId}
    ORDER BY "createdAt" DESC
    LIMIT 500
  `;

  return rows.filter((row) => {
    if (statusFilter && row.status !== statusFilter) return false;
    if (!search) return true;
    const hay = `${row.name} ${row.location} ${row.ipAddress} ${row.id}`.toLowerCase();
    return hay.includes(search);
  });
}

async function findById(cameraId, scope) {
  const rows = await prisma.$queryRaw`
    SELECT id, name, description, "rtspUrl", "ipAddress", location,
           "organizationId", "departmentId", "edgeNodeId", status::text AS status,
           model, firmware, "isActive", "createdAt", "updatedAt", "userId"
    FROM cameras
    WHERE id = ${cameraId}
      AND "organizationId" = ${scope.organizationId}
      AND "departmentId" = ${scope.branchId}
      AND "edgeNodeId" = ${scope.edgeNodeId}
    LIMIT 1
  `;
  return rows[0] || null;
}

async function create(data) {
  const id = data.id || `cam_${randomUUID().replace(/-/g, '').slice(0, 20)}`;
  const now = new Date();

  await prisma.$executeRaw`
    INSERT INTO cameras (
      id, name, description, "rtspUrl", "ipAddress", location,
      "organizationId", "departmentId", "edgeNodeId", status,
      model, firmware, "isActive", "createdAt", "updatedAt", "userId"
    ) VALUES (
      ${id}, ${data.name}, ${data.description}, ${data.rtspUrl}, ${data.ipAddress}, ${data.location},
      ${data.organizationId}, ${data.departmentId}, ${data.edgeNodeId},
      ${data.status}::"CameraStatus",
      ${data.model}, ${data.firmware}, ${data.isActive}, ${now}, ${now}, ${data.userId}
    )
  `;

  return findById(id, { organizationId: data.organizationId });
}

async function update(cameraId, scope, patch) {
  const existing = await findById(cameraId, scope);
  if (!existing) return null;

  const next = {
    name: patch.name ?? existing.name,
    description: patch.description ?? existing.description,
    rtspUrl: patch.rtspUrl ?? existing.rtspUrl,
    ipAddress: patch.ipAddress ?? existing.ipAddress,
    location: patch.location ?? existing.location,
    departmentId: patch.departmentId ?? existing.departmentId,
    edgeNodeId: patch.edgeNodeId ?? existing.edgeNodeId,
    status: patch.status ?? existing.status,
    model: patch.model ?? existing.model,
    firmware: patch.firmware ?? existing.firmware,
    isActive: patch.isActive ?? existing.isActive,
  };

  await prisma.$executeRaw`
    UPDATE cameras SET
      name = ${next.name},
      description = ${next.description},
      "rtspUrl" = ${next.rtspUrl},
      "ipAddress" = ${next.ipAddress},
      location = ${next.location},
      "departmentId" = ${next.departmentId},
      "edgeNodeId" = ${next.edgeNodeId},
      status = ${next.status}::"CameraStatus",
      model = ${next.model},
      firmware = ${next.firmware},
      "isActive" = ${next.isActive},
      "updatedAt" = ${new Date()}
    WHERE id = ${cameraId}
      AND "organizationId" = ${scope.organizationId}
      AND "departmentId" = ${scope.branchId}
      AND "edgeNodeId" = ${scope.edgeNodeId}
  `;

  return findById(cameraId, scope);
}

async function remove(cameraId, scope) {
  const existing = await findById(cameraId, scope);
  if (!existing) return false;

  await prisma.$executeRaw`
    DELETE FROM cameras
    WHERE id = ${cameraId}
      AND "organizationId" = ${scope.organizationId}
      AND "departmentId" = ${scope.branchId}
      AND "edgeNodeId" = ${scope.edgeNodeId}
  `;
  return true;
}

async function updateStatus(cameraId, scope, status) {
  await prisma.$executeRaw`
    UPDATE cameras SET status = ${status}::"CameraStatus", "updatedAt" = ${new Date()}
    WHERE id = ${cameraId} AND "organizationId" = ${scope.organizationId}
  `;
}

module.exports = {
  resolveCameraScope,
  findAll,
  findById,
  create,
  update,
  remove,
  updateStatus,
};
