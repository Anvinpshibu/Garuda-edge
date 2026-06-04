const crypto = require('crypto');
const prisma = require('../db/prisma');

const EDGE_SESSION_MARKER = 'garuda-edge';

function newSessionId() {
  return `es_${crypto.randomBytes(16).toString('hex')}`;
}

function mapSession(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.userId,
    tokenHash: row.token,
    expiresAt: row.tokenExpiry,
    revokedAt: row.isActive ? null : row.logoutTime,
    userAgent: row.userAgent,
    ipAddress: row.ipAddress,
  };
}

async function create(data) {
  const sessionId = newSessionId();
  const rows = await prisma.$queryRaw`
    INSERT INTO user_sessions (
      id, "userId", token, "ipAddress", "userAgent", browser,
      "loginTime", "lastActive", "tokenExpiry", "isActive", "createdAt", "updatedAt"
    )
    VALUES (
      ${sessionId},
      ${data.userId},
      ${data.tokenHash},
      ${data.ipAddress},
      ${data.userAgent},
      ${EDGE_SESSION_MARKER},
      NOW(),
      NOW(),
      ${data.expiresAt},
      true,
      NOW(),
      NOW()
    )
    RETURNING id, "userId", token, "tokenExpiry", "isActive", "logoutTime", "userAgent", "ipAddress"
  `;
  return mapSession(rows[0]);
}

async function findValid(tokenHash) {
  const rows = await prisma.$queryRaw`
    SELECT id, "userId", token, "tokenExpiry", "isActive", "logoutTime", "userAgent", "ipAddress"
    FROM user_sessions
    WHERE token = ${tokenHash}
      AND "isActive" = true
      AND "tokenExpiry" > NOW()
    LIMIT 1
  `;
  return mapSession(rows[0]);
}

async function revoke(id) {
  const rows = await prisma.$queryRaw`
    UPDATE user_sessions
    SET "isActive" = false, "logoutTime" = NOW(), "updatedAt" = NOW()
    WHERE id = ${id}
    RETURNING id, "userId", token, "tokenExpiry", "isActive", "logoutTime", "userAgent", "ipAddress"
  `;
  return mapSession(rows[0]);
}

async function revokeAllForUser(userId) {
  await prisma.$executeRaw`
    UPDATE user_sessions
    SET "isActive" = false, "logoutTime" = NOW(), "updatedAt" = NOW()
    WHERE "userId" = ${userId} AND "isActive" = true AND browser = ${EDGE_SESSION_MARKER}
  `;
}

async function deleteAll() {
  await prisma.$executeRaw`
    UPDATE user_sessions
    SET "isActive" = false, "logoutTime" = NOW(), "updatedAt" = NOW()
    WHERE browser = ${EDGE_SESSION_MARKER} AND "isActive" = true
  `;
}

module.exports = {
  create,
  findValid,
  revoke,
  revokeAllForUser,
  deleteAll,
};
