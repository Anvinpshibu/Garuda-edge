import useAuthStore from '../store/useAuthStore';
import {
  getPermissionsForRole,
  roleHasPermission,
} from '../rbac/permissions';
import { ROLES, isValidRole } from '../rbac/roles';

export default function usePermission() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role ?? null;

  const permissions =
    user?.permissions?.length > 0
      ? user.permissions
      : role
        ? getPermissionsForRole(role)
        : [];

  return {
    user,
    role,
    permissions,
    isSecurity: role === ROLES.SECURITY,
    isEdgeAdmin: role === ROLES.EDGE_ADMIN,
    isValidRole: isValidRole(role),
    hasPermission: (permission) =>
      permissions.includes(permission) || roleHasPermission(role, permission),
    hasAnyPermission: (perms) => perms.some((p) => permissions.includes(p) || roleHasPermission(role, p)),
    hasAllPermissions: (perms) => perms.every((p) => permissions.includes(p) || roleHasPermission(role, p)),
    hasRole: (allowedRoles) => {
      if (!role) return false;
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
      return roles.includes(role);
    },
  };
}
