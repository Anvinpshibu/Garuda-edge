import { create } from 'zustand';
import { getDefaultDashboardPath, getLoginPathForRole } from '../rbac/roles';
import { normalizeUser } from '../services/auth/authStorage';
import {
  establishSession,
  hydrateSession,
  terminateSession,
} from '../services/auth/sessionManager';

const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  sessionExpiresAt: null,
  isAuthenticated: false,
  isLoading: false,
  isHydrating: true,
  isInitializing: true,
  error: null,
  sessionExpired: false,

  setSession: ({ user, accessToken, expiresAt }) => {
    set({
      user: normalizeUser(user),
      accessToken,
      sessionExpiresAt: expiresAt || null,
      isAuthenticated: true,
      isLoading: false,
      sessionExpired: false,
      error: null,
    });
  },

  clearSession: () => {
    set({
      user: null,
      accessToken: null,
      sessionExpiresAt: null,
      isAuthenticated: false,
      isLoading: false,
      sessionExpired: false,
      error: null,
    });
  },

  login: async (username, password) => {
    set({ isLoading: true, error: null, sessionExpired: false });

    try {
      const session = await establishSession({ username, password });

      set({
        user: session.user,
        accessToken: session.accessToken,
        sessionExpiresAt: session.expiresAt,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return {
        success: true,
        user: session.user,
        accessToken: session.accessToken,
      };
    } catch (error) {
      const errorMessage =
        error.message === 'Network Error'
          ? 'Backend server not running or unreachable'
          : error.response?.data?.error?.message ||
            error.response?.data?.message ||
            error.message ||
            'Invalid username or password';

      set({
        isLoading: false,
        error: errorMessage,
        isAuthenticated: false,
      });

      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });

    try {
      await terminateSession();
    } catch (error) {
      console.error('[AUTH] Logout error:', error);
    } finally {
      get().clearSession();
      set({ isLoading: false, isHydrating: false, isInitializing: false });
    }
  },

  hydrate: async () => {
    set({ isHydrating: true, isInitializing: true });

    try {
      const session = await hydrateSession();

      if (!session) {
        get().clearSession();
        return null;
      }

      set({
        user: normalizeUser(session.user),
        accessToken: session.accessToken,
        sessionExpiresAt: session.expiresAt,
        isAuthenticated: true,
        sessionExpired: false,
        error: null,
      });

      return session;
    } catch (error) {
      console.error('[AUTH] Hydration failed:', error);
      get().clearSession();
      return null;
    } finally {
      set({ isHydrating: false, isInitializing: false });
    }
  },

  handleUnauthorized: async (reason = 'session_expired') => {
    await get().logout();
    set({
      sessionExpired: reason === 'session_expired' || reason === 'refresh_failed',
      isAuthenticated: false,
    });
  },

  getDashboardPath: () => {
    const { user } = get();
    return user?.role ? getDefaultDashboardPath(user.role) : '/auth/security-login';
  },

  getLoginPath: () => {
    const { user } = get();
    return user?.role ? getLoginPathForRole(user.role) : '/auth/security-login';
  },

  clearError: () => set({ error: null }),
}));

if (typeof window !== 'undefined') {
  window.addEventListener('auth-unauthorized', (event) => {
    useAuthStore.getState().handleUnauthorized(event.detail?.reason);
  });
}

export default useAuthStore;
