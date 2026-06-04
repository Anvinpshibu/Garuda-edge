import usePermission from '@/hooks/usePermission';

export function PermissionGate({
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  children,
}) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermission();

  let allowed = true;

  if (permission) {
    allowed = hasPermission(permission);
  } else if (permissions?.length) {
    allowed = requireAll ? hasAllPermissions(permissions) : hasAnyPermission(permissions);
  }

  if (!allowed) {
    return fallback;
  }

  return children;
}

export function PermissionDenied({ message = 'You do not have permission to perform this action.' }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
      {message}
    </div>
  );
}

export default PermissionGate;
