/**
 * JWT-enforced tenant scope — organization → branch → edge node.
 * Query/body scope params must match JWT claims; overrides are rejected.
 */

const SCOPE_KEYS = Object.freeze({
  organizationId: ['organization_id', 'organizationId'],
  branchId: ['branch_id', 'branchId', 'department_id', 'departmentId'],
  edgeNodeId: ['edge_node_id', 'edgeNodeId'],
});

function readScopeValue(source, keys) {
  if (!source || typeof source !== 'object') return null;
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      return String(value).trim();
    }
  }
  return null;
}

function getJwtScope(user) {
  return {
    organizationId: user?.organization_id || user?.organizationId || null,
    branchId: user?.branch_id || user?.branchId || user?.department_id || user?.departmentId || null,
    edgeNodeId: user?.edge_node_id || user?.edgeNodeId || null,
  };
}

function scopeError(message, statusCode = 403, code = 'SCOPE_FORBIDDEN') {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

function assertScopeComplete(scope) {
  if (!scope.organizationId || !scope.branchId || !scope.edgeNodeId) {
    throw scopeError(
      'organization_id, branch_id, and edge_node_id are required in session scope',
      403,
      'SCOPE_INCOMPLETE'
    );
  }
}

function assertScopeParamsNotOverridden(source, jwtScope) {
  const pairs = [
    [SCOPE_KEYS.organizationId, jwtScope.organizationId],
    [SCOPE_KEYS.branchId, jwtScope.branchId],
    [SCOPE_KEYS.edgeNodeId, jwtScope.edgeNodeId],
  ];

  for (const [keys, expected] of pairs) {
    const provided = readScopeValue(source, keys);
    if (provided && expected && provided !== String(expected)) {
      throw scopeError('Access denied: scope parameters do not match your assigned branch/node', 403, 'SCOPE_MISMATCH');
    }
  }
}

function resolveScope(query = {}, user = null) {
  const jwtScope = getJwtScope(user);
  assertScopeComplete(jwtScope);
  assertScopeParamsNotOverridden(query, jwtScope);
  return jwtScope;
}

function scopeWhere(scope) {
  if (!scope) return {};
  return {
    organizationId: scope.organizationId,
    branchId: scope.branchId,
    edgeNodeId: scope.edgeNodeId,
  };
}

module.exports = {
  SCOPE_KEYS,
  getJwtScope,
  resolveScope,
  scopeWhere,
  assertScopeComplete,
  assertScopeParamsNotOverridden,
  scopeError,
};
