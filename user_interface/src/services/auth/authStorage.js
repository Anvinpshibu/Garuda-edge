import { normalizeRole } from '../../utils/normalizeRole';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'garuda_edge_access_token',
  USER: 'garuda_edge_user',
  SESSION_EXPIRES_AT: 'garuda_edge_session_expires_at',
};

function normalizeUser(rawUser) {
  if (!rawUser) return null;

  return {
    userId: rawUser.user_id || rawUser.userId || rawUser.id,
    username: rawUser.username,
    role: normalizeRole(rawUser.role),
    organizationId: rawUser.organization_id || rawUser.organizationId,
    branchId: rawUser.branch_id || rawUser.branchId,
    edgeNodeId: rawUser.edge_node_id || rawUser.edgeNodeId,
    permissions: rawUser.permissions || [],
    isActive: rawUser.is_active ?? rawUser.isActive ?? true,
    lastLoginAt: rawUser.last_login_at || rawUser.lastLoginAt || null,
  };
}

export function getStoredAccessToken() {
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

export function getStoredUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.USER);
  if (!raw) return null;

  try {
    return normalizeUser(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function getSessionExpiresAt() {
  const value = localStorage.getItem(STORAGE_KEYS.SESSION_EXPIRES_AT);
  return value ? Number(value) : null;
}

export function isSessionExpired() {
  const expiresAt = getSessionExpiresAt();
  if (!expiresAt) return false;
  return Date.now() >= expiresAt;
}

export function persistAuthSession({ accessToken, user, expiresIn }) {
  const normalizedUser = normalizeUser(user);
  const expiresAt = Date.now() + (expiresIn || 900) * 1000;

  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(normalizedUser));
  localStorage.setItem(STORAGE_KEYS.SESSION_EXPIRES_AT, String(expiresAt));

  return {
    accessToken,
    user: normalizedUser,
    expiresAt,
  };
}

export function clearAuthSession() {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.SESSION_EXPIRES_AT);
}

export function hasStoredSession() {
  return Boolean(getStoredAccessToken());
}

export { normalizeUser, STORAGE_KEYS };
