const prisma = require('../db/prisma');
const { normalizeCloudRole, isEdgePortalRole, parseAllowedPortals } = require('../config/cloudRoles');
const { isEdgeNodeStatusEligible } = require('../config/edgeValidationMode');

async function fetchEdgeNodeRuntime(edgeNodeId) {
  if (!edgeNodeId) return null;
  const rows = await prisma.$queryRaw`
    SELECT id, name, status, "isActive", "organizationId", "departmentId"
    FROM edge_nodes
    WHERE id = ${edgeNodeId}
    LIMIT 1
  `;
  return rows[0] || null;
}

async function fetchOrganizationRuntime(organizationId) {
  if (!organizationId) return null;
  const rows = await prisma.$queryRaw`
    SELECT id, name, "isActive", "organizationStatus"
    FROM organizations
    WHERE id = ${organizationId}
    LIMIT 1
  `;
  return rows[0] || null;
}

async function fetchBranchRuntime(branchId) {
  if (!branchId) return null;
  const rows = await prisma.$queryRaw`
    SELECT id, name, "isActive", status, "organizationId"
    FROM branches
    WHERE id = ${branchId}
    LIMIT 1
  `;
  return rows[0] || null;
}

async function fetchUserRoles(userId) {
  const rows = await prisma.$queryRaw`
    SELECT ur.id, ur."roleId", ur."organizationId", ur."isActive", r.name AS role_name, r.portal
    FROM user_roles ur
    JOIN roles r ON r.id = ur."roleId"
    WHERE ur."userId" = ${userId} AND ur."isActive" = true
  `;
  return rows;
}

/**
 * Runtime validation before edge login/session refresh (shared DB).
 */
async function validateEdgeScopeAtLogin(user) {
  const failures = [];
  const cloudRole = normalizeCloudRole(user.cloudRole || user.role);

  if (!isEdgePortalRole(cloudRole)) {
    failures.push(`role_not_edge_eligible:${cloudRole}`);
  }

  const portals = parseAllowedPortals(user.allowedPortals);
  if (!portals.includes('edge')) {
    failures.push('allowed_portals_missing_edge');
  }

  if (!user.organizationId) failures.push('missing_organization_id');
  if (!user.branchId) failures.push('missing_branch_id');
  if (!user.edgeNodeId) failures.push('missing_edge_node_id');

  const org = await fetchOrganizationRuntime(user.organizationId);
  if (!org) failures.push('organization_not_found');
  else if (!org.isActive || ['INACTIVE', 'SUSPENDED'].includes(org.organizationStatus || '')) {
    failures.push('organization_inactive');
  }

  const branch = await fetchBranchRuntime(user.branchId);
  if (!branch) failures.push('branch_not_found');
  else if (!branch.isActive || (branch.status && branch.status !== 'ACTIVE')) {
    failures.push('branch_inactive');
  } else if (branch.organizationId !== user.organizationId) {
    failures.push('branch_org_mismatch');
  }

  const edgeNode = await fetchEdgeNodeRuntime(user.edgeNodeId);
  if (!edgeNode) failures.push('edge_node_not_found');
  else if (!isEdgeNodeStatusEligible(edgeNode)) {
    if (!edgeNode.isActive) failures.push('edge_node_inactive');
    else failures.push(`edge_node_status_${(edgeNode.status || 'unknown').toLowerCase()}`);
  } else if (edgeNode.organizationId !== user.organizationId) {
    failures.push('edge_node_org_mismatch');
  } else if (edgeNode.departmentId && edgeNode.departmentId !== user.branchId) {
    failures.push('edge_node_branch_mismatch');
  }

  const userRoles = await fetchUserRoles(user.id);
  const roleLinked = userRoles.some(
    (ur) => normalizeCloudRole(ur.role_name) === cloudRole
  );
  if (!roleLinked) failures.push('user_role_not_linked');

  return {
    valid: failures.length === 0,
    failures,
    cloudRole,
    portals,
    userRoles: userRoles.map((ur) => ({
      roleId: ur.roleId,
      roleName: ur.role_name,
      organizationId: ur.organizationId,
      portal: ur.portal,
    })),
    scope: {
      organizationId: user.organizationId,
      branchId: user.branchId,
      edgeNodeId: user.edgeNodeId,
      edgeNodeStatus: edgeNode?.status || null,
    },
  };
}

module.exports = {
  validateEdgeScopeAtLogin,
  fetchEdgeNodeRuntime,
  fetchUserRoles,
};
