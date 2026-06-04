import { createContext, useContext, useEffect } from 'react';
import useAuthStore from '@/store/useAuthStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isInitializing = useAuthStore((s) => s.isInitializing);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <AuthContext.Provider value={{ isInitializing }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}

export default AuthProvider;
