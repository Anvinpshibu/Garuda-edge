import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import usePermission from '../../hooks/usePermission';
import { getDefaultDashboardPath, getLoginPathForRole, ROLES } from '../../rbac/roles';
import ModuleUnavailable from '../routing/ModuleUnavailable';

const AuthLoadingScreen = () => (
  <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF8A00]" />
  </div>
);

const ProtectedRoute = () => {
  const { isAuthenticated, isInitializing, user } = useAuthStore();
  const location = useLocation();

  if (isInitializing) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    const loginPath =
      location.pathname.includes('/edge-admin')
        ? '/auth/edge-admin-login'
        : '/auth/security-login';

    return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};

export const GuestRoute = ({ expectedRole }) => {
  const { isAuthenticated, isInitializing, user } = useAuthStore();

  if (isInitializing) {
    return <AuthLoadingScreen />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultDashboardPath(user.role)} replace />;
  }

  return <Outlet context={{ expectedRole }} />;
};

export const RoleBasedRoute = ({ allowedRoles }) => {
  const { hasRole } = usePermission();
  const { user } = useAuthStore();

  if (!hasRole(allowedRoles)) {
    const fallbackPath = user?.role
      ? getDefaultDashboardPath(user.role)
      : getLoginPathForRole(ROLES.SECURITY);

    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
};

export const PermissionRoute = ({ permission, permissions, requireAll = false }) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermission();
  const { user } = useAuthStore();

  let allowed = true;

  if (permission) {
    allowed = hasPermission(permission);
  } else if (permissions?.length) {
    allowed = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }

  if (!allowed) {
    return <ModuleUnavailable permission={permission} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
