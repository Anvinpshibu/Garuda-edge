import { createContext, useContext, useMemo } from 'react';
import useAuthStore from '@/store/useAuthStore';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const sessionExpiresAt = useAuthStore((s) => s.sessionExpiresAt);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      sessionExpiresAt,
      isAuthenticated,
      sessionExpired,
      organizationId: user?.organizationId,
      branchId: user?.branchId,
      edgeNodeId: user?.edgeNodeId,
      role: user?.role,
      permissions: user?.permissions || [],
    }),
    [user, accessToken, sessionExpiresAt, isAuthenticated, sessionExpired]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSessionContext() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSessionContext must be used within SessionProvider');
  return ctx;
}

export default SessionProvider;
