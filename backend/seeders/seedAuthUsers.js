/**
 * GARUDA EDGE — idempotent auth user seeder (Prisma / PostgreSQL)
 */
const prisma = require('../db/prisma');
const userRepo = require('../repositories/userRepository');
const refreshTokenRepo = require('../repositories/refreshTokenRepository');
const { getPermissionsForRole } = require('../rbac/permissions');
const { DEFAULT_SCOPE, AUTH_SEED_USERS, PROVISIONED_BY } = require('./constants');

async function seedAuthUsers(options = {}) {
  const {
    fresh = false,
    forceResetPassword = false,
    disconnect = true,
    quiet = false,
  } = options;

  const log = quiet ? () => {} : console.log.bind(console);

  if (fresh) {
    await refreshTokenRepo.deleteAll();
    log('Revoked GARUDA EDGE sessions in platform user_sessions (fresh mode) — MAIN users preserved');
  }

  const results = { created: [], updated: [], skipped: [], passwordsReset: [] };

  for (const def of AUTH_SEED_USERS) {
    const permissions = getPermissionsForRole(def.role);
    const existing = await userRepo.findByUsernameOrExternalId(def.username, def.externalUserId);

    if (existing && existing.username !== def.username) {
      throw new Error(
        `Seed conflict: externalUserId ${def.externalUserId} already used by username "${existing.username}"`
      );
    }

    if (existing) {
      const scopeChanged =
        existing.organizationId !== DEFAULT_SCOPE.organizationId ||
        existing.branchId !== DEFAULT_SCOPE.branchId ||
        existing.edgeNodeId !== DEFAULT_SCOPE.edgeNodeId;
      const roleChanged = existing.role !== def.role;
      const permChanged =
        JSON.stringify([...(existing.permissions || [])].sort()) !==
        JSON.stringify([...permissions].sort());

      if (scopeChanged || roleChanged || !existing.isActive) {
        await userRepo.updateUser(existing.id, {
          role: def.role,
          organizationId: DEFAULT_SCOPE.organizationId,
          branchId: DEFAULT_SCOPE.branchId,
          isActive: true,
        });
        results.updated.push(def.username);
        log(`↻ Synced user: ${def.username} (${def.role})`);
      } else {
        results.skipped.push(def.username);
        log(`✓ User exists: ${def.username}`);
      }

      if (forceResetPassword) {
        await userRepo.updateUser(existing.id, { password: def.password });
        results.passwordsReset.push(def.username);
        log(`🔑 Password reset: ${def.username}`);
      }

      continue;
    }

    await userRepo.createUser({
      externalUserId: def.externalUserId,
      username: def.username,
      password: def.password,
      role: def.role,
      organizationId: DEFAULT_SCOPE.organizationId,
      branchId: DEFAULT_SCOPE.branchId,
      edgeNodeId: DEFAULT_SCOPE.edgeNodeId,
      permissions,
      isActive: true,
      provisionedBy: PROVISIONED_BY,
    });

    results.created.push(def.username);
    log(`+ Created user: ${def.username} (${def.role})`);
  }

  if (disconnect) {
    await prisma.$disconnect();
  }

  return results;
}

async function ensureAuthUsersSeeded(options = {}) {
  return seedAuthUsers({
    fresh: false,
    forceResetPassword: false,
    disconnect: false,
    quiet: options.quiet ?? true,
  });
}

module.exports = {
  seedAuthUsers,
  ensureAuthUsersSeeded,
  AUTH_SEED_USERS,
  DEFAULT_SCOPE,
};
