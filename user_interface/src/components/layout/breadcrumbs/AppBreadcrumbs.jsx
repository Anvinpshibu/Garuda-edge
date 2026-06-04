import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import useBreadcrumbs from '@/hooks/useBreadcrumbs';
import { getDefaultDashboardPath } from '@/rbac/roles';
import useAuthStore from '@/store/useAuthStore';

export default function AppBreadcrumbs() {
  const { breadcrumbs, pageTitle } = useBreadcrumbs();
  const user = useAuthStore((s) => s.user);
  const homePath = user?.role ? getDefaultDashboardPath(user.role) : '/dashboard';

  if (breadcrumbs.length === 0) return null;

  return (
    <div className="px-4 lg:px-6 py-3 border-b border-[var(--shell-border)] bg-[var(--shell-surface)]/80 backdrop-blur-sm">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm flex-wrap">
        <Link
          to={homePath}
          className="inline-flex items-center gap-1 text-[var(--shell-text-muted)] hover:text-[#FF8A00] transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span className="sr-only">Home</span>
        </Link>

        {breadcrumbs.map((crumb, index) => (
          <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5 text-[var(--shell-text-muted)]" />
            {crumb.path ? (
              <Link
                to={crumb.path}
                className="text-[var(--shell-text-muted)] hover:text-[var(--shell-text)] font-medium transition-colors"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className="font-semibold text-[var(--shell-text)]">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>
      <h1 className="mt-1 text-lg font-black tracking-tight text-[var(--shell-text)]">{pageTitle}</h1>
    </div>
  );
}
