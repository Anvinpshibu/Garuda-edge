import { Link } from 'react-router-dom';
import useAuthStore from '@/store/useAuthStore';
import { getDefaultDashboardPath } from '@/rbac/roles';

export default function NotFoundPage() {
  const user = useAuthStore((s) => s.user);
  const home = user?.role ? getDefaultDashboardPath(user.role) : '/auth/security-login';

  return (
    <div className="min-h-screen bg-[var(--shell-bg)] flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <p className="text-6xl font-black text-[#FF8A00]">404</p>
        <h1 className="text-2xl font-bold text-[var(--shell-text)] mt-4">Page not found</h1>
        <p className="text-sm text-[var(--shell-text-muted)] mt-2">
          This route is not part of GARUDA EDGE. Use the sidebar to navigate.
        </p>
        <Link
          to={home}
          className="inline-block mt-6 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#FF8A00] text-white"
        >
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
