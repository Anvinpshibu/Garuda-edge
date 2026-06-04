import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import useAuthStore from '@/store/useAuthStore';
import { getDefaultDashboardPath } from '@/rbac/roles';

export default function ModuleUnavailable({ title = 'Module unavailable', permission }) {
  const user = useAuthStore((s) => s.user);
  const home = user?.role ? getDefaultDashboardPath(user.role) : '/auth/security-login';

  return (
    <div className="flex flex-col items-center justify-center min-h-[320px] text-center px-6">
      <div className="w-14 h-14 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center mb-4">
        <ShieldOff className="w-7 h-7 text-[#FF8A00]" />
      </div>
      <h3 className="text-lg font-bold text-[var(--shell-text)]">{title}</h3>
      <p className="text-sm text-[var(--shell-text-muted)] mt-2 max-w-md">
        Your account does not have access to this module
        {permission ? ` (${permission})` : ''}.
      </p>
      <Link
        to={home}
        className="mt-5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#FF8A00] text-white"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
