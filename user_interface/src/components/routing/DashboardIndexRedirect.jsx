import { Navigate } from 'react-router-dom';
import useAuthStore from '@/store/useAuthStore';
import { getDefaultDashboardPath } from '@/rbac/roles';
import { PageLoadingState } from '@/components/layout';

export default function DashboardIndexRedirect() {
  const { user, isInitializing } = useAuthStore();

  if (isInitializing) {
    return <PageLoadingState message="Loading dashboard…" />;
  }

  const target = user?.role ? getDefaultDashboardPath(user.role) : '/auth/security-login';
  return <Navigate to={target} replace />;
}
