const userRepo = require('../repositories/userRepository');
const { toAuthJSON } = require('../db/mappers');
const { isMockAuthEnabled } = require('../middleware/mockAuthMiddleware');
const { MOCK_USERS } = require('../config/mockUsers');
const { success, error } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

function mockUsersForScope(req) {
  const orgId = req.user?.organization_id;
  const branchId = req.user?.branch_id;
  const edgeNodeId = req.user?.edge_node_id;

  return Object.values(MOCK_USERS)
    .filter((u) => !orgId || u.organizationId === orgId)
    .filter((u) => !branchId || u.branchId === branchId)
    .filter((u) => !edgeNodeId || u.edgeNodeId === edgeNodeId)
    .map((u) => ({
      id: u.id,
      user_id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      organization_id: u.organizationId,
      branch_id: u.branchId,
      edge_node_id: u.edgeNodeId,
      is_active: true,
      last_login_at: new Date().toISOString(),
    }));
}

const getUsers = asyncHandler(async (req, res) => {
  const scope = {
    organizationId: req.user.organization_id,
    branchId: req.user.branch_id,
    edgeNodeId: req.user.edge_node_id,
  };

  let users = [];
  try {
    users = await userRepo.findAll(scope);
  } catch (err) {
    if (!isMockAuthEnabled()) throw err;
  }

  if (isMockAuthEnabled()) {
    const mockUsers = mockUsersForScope(req);
    const seen = new Set(users.map((u) => u.id));
    for (const mock of mockUsers) {
      if (!seen.has(mock.id)) {
        users.push({
          id: mock.id,
          externalUserId: mock.id,
          username: mock.username,
          role: mock.role,
          organizationId: mock.organization_id,
          branchId: mock.branch_id,
          edgeNodeId: mock.edge_node_id,
          isActive: true,
          lastLoginAt: mock.last_login_at,
        });
      }
    }
  }

  return success(res, { users: users.map((u) => toAuthJSON(u)) });
});

const createUser = asyncHandler(async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return error(res, 'username, password, and role are required', 400, 'VALIDATION_ERROR');
  }

  if (!['security', 'edge_admin'].includes(role)) {
    return error(res, 'role must be security or edge_admin', 400, 'VALIDATION_ERROR');
  }

  const existingUser = await userRepo.findByUsername(username);
  if (existingUser) {
    return error(res, 'Username already exists', 400, 'DUPLICATE_USER');
  }

  const user = await userRepo.createUser({
    externalUserId: `usr_${Date.now()}`,
    username,
    password,
    role,
    organizationId: req.user.organization_id || 'org_garuda_001',
    branchId: req.user.branch_id || 'branch_hq_001',
    edgeNodeId: req.user.edge_node_id || 'edge_node_001',
    createdById: req.user.user_id || req.user.id,
  });

  return success(res, { user: toAuthJSON(user) }, 201);
});

const updateUser = asyncHandler(async (req, res) => {
  const { username, role, password } = req.body;
  const { id } = req.params;

  if (isMockAuthEnabled() && String(id).startsWith('usr_mock_')) {
    return error(res, 'Mock users cannot be modified — switch to database auth for persistence', 400, 'MOCK_USER_READONLY');
  }

  const user = await userRepo.findById(id);
  if (!user) {
    return error(res, 'User not found', 404, 'NOT_FOUND');
  }

  const update = {};
  if (username) update.username = username;
  if (role) update.role = role;
  if (password) update.password = password;

  const updated = await userRepo.updateUser(id, update);
  return success(res, { user: toAuthJSON(updated) });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const { id } = req.params;

  if (typeof isActive !== 'boolean') {
    return error(res, 'isActive must be a boolean', 400, 'VALIDATION_ERROR');
  }

  if (isMockAuthEnabled() && String(id).startsWith('usr_mock_')) {
    return error(res, 'Mock users cannot be modified — switch to database auth for persistence', 400, 'MOCK_USER_READONLY');
  }

  const user = await userRepo.findById(id);
  if (!user) {
    return error(res, 'User not found', 404, 'NOT_FOUND');
  }

  const updated = await userRepo.updateUser(id, { isActive });
  return success(res, { user: toAuthJSON(updated) });
});

module.exports = {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
};
