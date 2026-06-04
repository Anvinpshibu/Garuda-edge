import {
  clearAuthSession,
  getSessionExpiresAt,
  getStoredAccessToken,
  getStoredUser,
  hasStoredSession,
  isSessionExpired,
  persistAuthSession,
} from './authStorage';
import {
  fetchCurrentUserRequest,
  fetchPermissionsRequest,
  loginRequest,
  logoutRequest,
  refreshSessionRequest,
} from './authApi';

async function enrichUserFromApi(user) {
  try {
    const permissionsPayload = await fetchPermissionsRequest();
    const me = await fetchCurrentUserRequest();
    return {
      ...(me || user),
      permissions: permissionsPayload?.permissions || me?.permissions || user?.permissions || [],
    };
  } catch {
    return user;
  }
}

export async function establishSession(credentials) {
  const auth = await loginRequest(credentials.username, credentials.password);
  const session = persistAuthSession({
    accessToken: auth.access_token,
    user: auth.user,
    expiresIn: auth.expires_in,
  });
  const enriched = await enrichUserFromApi(session.user);
  return persistAuthSession({
    accessToken: session.accessToken,
    user: enriched,
    expiresIn: auth.expires_in,
  });
}

export async function hydrateSession() {
  if (!hasStoredSession()) {
    return null;
  }

  const storedUser = getStoredUser();
  const accessToken = getStoredAccessToken();

  try {
    if (!isSessionExpired() && storedUser && accessToken) {
      const enriched = await enrichUserFromApi(storedUser);
      return persistAuthSession({
        accessToken,
        user: enriched,
        expiresIn: Math.max(
          60,
          Math.floor(((getSessionExpiresAt() || Date.now()) - Date.now()) / 1000)
        ),
      });
    }

    return await renewSession();
  } catch {
    try {
      return await renewSession();
    } catch {
      clearAuthSession();
      return null;
    }
  }
}

export async function renewSession() {
  const auth = await refreshSessionRequest();

  return persistAuthSession({
    accessToken: auth.access_token,
    user: auth.user,
    expiresIn: auth.expires_in,
  });
}

export async function terminateSession() {
  try {
    await logoutRequest();
  } finally {
    clearAuthSession();
  }
}

export async function reloadCurrentUser() {
  const user = await fetchCurrentUserRequest();
  const accessToken = getStoredAccessToken();

  if (!accessToken) {
    throw new Error('Missing access token');
  }

  return persistAuthSession({
    accessToken,
    user,
    expiresIn: 900,
  });
}
