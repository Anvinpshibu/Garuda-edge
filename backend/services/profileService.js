const { findMockUserById } = require('../config/mockUsers');
const { isMockAuthEnabled } = require('../middleware/mockAuthMiddleware');
const { getPermissionsForRole } = require('../rbac/permissions');
const { resolveScopeLabels } = require('../repositories/scopeContextRepository');
const { getJwtScope } = require('../db/scopeResolver');
const userRepo = require('../repositories/userRepository');

async function buildProfileFromSession(user) {
  const mockUser = isMockAuthEnabled() ? findMockUserById(user.user_id || user.id) : null;
  const scope = getJwtScope(user);
  const labels = await resolveScopeLabels(scope);

  let dbUser = null;
  if (!isMockAuthEnabled()) {
    try {
      dbUser = await userRepo.findById(user.id || user.user_id);
    } catch {
      dbUser = null;
    }
  }

  const allowedPortals = user.allowed_portals || user.allowedPortals || dbUser?.allowedPortals || ['edge'];

  return {
    user_id: user.user_id || user.id,
    username: user.username || dbUser?.username,
    email: dbUser?.email || mockUser?.email || `${user.username}@edge.local`,
    full_name: mockUser?.fullName || dbUser?.username || user.username,
    role: user.role,
    organization_id: scope.organizationId,
    branch_id: scope.branchId,
    edge_node_id: scope.edgeNodeId,
    organization_name: labels.organization_name || mockUser?.organizationName || null,
    branch_name: labels.branch_name || mockUser?.branchName || null,
    edge_node_name: labels.edge_node_name || mockUser?.edgeNodeName || null,
    allowed_portals: allowedPortals,
    avatar_url: mockUser?.avatarUrl || null,
    is_active: user.is_active !== false && dbUser?.isActive !== false,
    permissions: user.permissions?.length ? user.permissions : getPermissionsForRole(user.role),
    created_at: mockUser?.createdAt || null,
    last_login_at: dbUser?.lastLoginAt || mockUser?.lastLoginAt || null,
    notification_preferences: {
      email_alerts: true,
      push_alerts: true,
      critical_only: false,
    },
  };
}

async function getProfile(user) {
  return { profile: await buildProfileFromSession(user) };
}

async function updateProfile(user, body = {}) {
  const profile = await buildProfileFromSession(user);
  if (body.full_name) profile.full_name = body.full_name.trim();
  if (body.email) profile.email = body.email.trim();
  if (body.notification_preferences) {
    profile.notification_preferences = {
      ...profile.notification_preferences,
      ...body.notification_preferences,
    };
  }
  return { profile };
}

async function changePassword(user, body = {}) {
  if (!body.current_password || !body.new_password) {
    const err = new Error('current_password and new_password are required');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  if (isMockAuthEnabled()) {
    const mockUser = findMockUserById(user.user_id || user.id);
    if (mockUser && body.current_password !== mockUser.password) {
      const err = new Error('Current password is incorrect');
      err.statusCode = 401;
      err.code = 'INVALID_PASSWORD';
      throw err;
    }
    return { message: 'Password updated (mock auth — change not persisted)' };
  }

  const err = new Error('Password change requires database auth');
  err.statusCode = 501;
  err.code = 'NOT_IMPLEMENTED';
  throw err;
}

async function uploadAvatar(user, body = {}) {
  return {
    avatar_url: body.avatar_url || null,
    message: 'Avatar updated',
  };
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  uploadAvatar,
};
