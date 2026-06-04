import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon } from 'lucide-react';
import { ROLE_LABELS, ROLES } from '../../../rbac/roles';
import useAuthStore from '../../../store/useAuthStore';

export default function SidebarFooter({ collapsed = false }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const getLoginPath = useAuthStore((s) => s.getLoginPath);
  const navigate = useNavigate();
  const role = user?.role;
  const footerLabel = role === ROLES.SECURITY ? 'SEC-EDGE' : 'EDGE-ADMIN';

  const profilePath =
    role === ROLES.EDGE_ADMIN ? '/dashboard/edge-admin/profile' : '/dashboard/security/profile';

  const handleLogout = async () => {
    await logout();
    navigate(getLoginPath(), { replace: true });
  };

  const linkClass = ({ isActive }) =>
    [
      'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
      isActive
        ? 'bg-orange-500/15 text-orange-300'
        : 'text-[var(--shell-sidebar-text-muted)] hover:bg-white/5 hover:text-[var(--shell-sidebar-text)]',
      collapsed ? 'justify-center px-2' : '',
    ].join(' ');

  return (
    <div
      className={[
        'mt-auto pt-4 border-t border-[var(--shell-sidebar-border)]',
        collapsed ? 'text-center' : '',
      ].join(' ')}
    >
      <div className={collapsed ? 'space-y-2' : 'px-1 space-y-1'}>
        <NavLink to={profilePath} className={linkClass} title="Profile">
          <UserIcon className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Profile</span>}
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className={[
            'w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer',
            'text-red-400 hover:bg-red-500/10 hover:text-red-300',
            collapsed ? 'justify-center px-2' : '',
          ].join(' ')}
          title="Logout"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {!collapsed ? (
        <div className="px-3 space-y-2 mt-4">
          <div className="text-[10px] font-mono text-[var(--shell-sidebar-text-muted)] flex justify-between items-center">
            <span>{footerLabel}</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE
            </span>
          </div>
          {user?.edgeNodeId && (
            <p className="text-[10px] text-[var(--shell-sidebar-text-muted)] truncate font-mono">
              {user.edgeNodeId}
            </p>
          )}
          <p className="text-[10px] text-[var(--shell-sidebar-text-muted)]">
            {ROLE_LABELS[role] || role}
          </p>
        </div>
      ) : (
        <div className="flex justify-center py-1 mt-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
      )}
    </div>
  );
}
