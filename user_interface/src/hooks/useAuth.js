import useAuthStore from '@/store/useAuthStore';

export function useAuth() {
  const store = useAuthStore();

  return {
    user: store.user,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    isInitializing: store.isInitializing,
    isHydrating: store.isHydrating,
    error: store.error,
    sessionExpired: store.sessionExpired,
    login: store.login,
    logout: store.logout,
    hydrate: store.hydrate,
    clearError: store.clearError,
    getDashboardPath: store.getDashboardPath,
    getLoginPath: store.getLoginPath,
  };
}

export default useAuth;
