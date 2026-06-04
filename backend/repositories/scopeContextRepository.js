const prisma = require('../db/prisma');

async function findOrganizationName(organizationId) {
  if (!organizationId) return null;
  try {
    const rows = await prisma.$queryRaw`
      SELECT name FROM organizations WHERE id = ${organizationId} LIMIT 1
    `;
    return rows[0]?.name || null;
  } catch {
    return null;
  }
}

async function findBranchName(branchId) {
  if (!branchId) return null;
  try {
    const rows = await prisma.$queryRaw`
      SELECT name FROM branches WHERE id = ${branchId} LIMIT 1
    `;
    if (rows[0]?.name) return rows[0].name;
  } catch {
    // branches table may not exist in older schemas
  }

  try {
    const rows = await prisma.$queryRaw`
      SELECT name FROM departments WHERE id = ${branchId} LIMIT 1
    `;
    return rows[0]?.name || null;
  } catch {
    return null;
  }
}

async function findEdgeNodeName(edgeNodeId) {
  if (!edgeNodeId) return null;
  try {
    const rows = await prisma.$queryRaw`
      SELECT name FROM edge_nodes WHERE id = ${edgeNodeId} LIMIT 1
    `;
    return rows[0]?.name || null;
  } catch {
    return null;
  }
}

async function resolveScopeLabels(scope = {}) {
  const [organizationName, branchName, edgeNodeName] = await Promise.all([
    findOrganizationName(scope.organizationId),
    findBranchName(scope.branchId),
    findEdgeNodeName(scope.edgeNodeId),
  ]);

  return {
    organization_name: organizationName,
    branch_name: branchName,
    edge_node_name: edgeNodeName,
  };
}

module.exports = {
  findOrganizationName,
  findBranchName,
  findEdgeNodeName,
  resolveScopeLabels,
};
