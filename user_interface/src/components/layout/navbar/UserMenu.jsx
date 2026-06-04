import { useState, useRef, useEffect } from 'react';
import { LogOut, User as UserIcon, ChevronDown, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/useAuthStore';
import { ROLE_LABELS, ROLES } from '@/rbac/roles';

export default function UserMenu() {
  const { user, logout, getLoginPath } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate(getLoginPath(), { replace: true });
  };

  const profilePath =
    user?.role === ROLES.EDGE_ADMIN ? '/dashboard/edge-admin/profile' : '/dashboard/security/profile';

  const settingsPath = user?.role === ROLES.EDGE_ADMIN ? '/dashboard/edge-admin/settings' : null;

  const roleLabel = ROLE_LABELS[user?.role] || user?.role;

  return (
    <div className="flex items-center gap-2" ref={ref}>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="hidden sm:flex items-center gap-2.5 bg-[var(--shell-surface-muted)] border border-[var(--shell-border)] rounded-full py-1.5 pl-1.5 pr-3 hover:border-orange-200 transition-colors cursor-pointer"
        >
          <div className="w-7 h-7 rounded-full bg-[var(--shell-surface)] border border-[var(--shell-border)] flex items-center justify-center">
            <UserIcon className="w-3.5 h-3.5 text-[var(--shell-text-muted)]" />
          </div>
          <div className="text-xs leading-tight text-left">
            <p className="font-semibold text-[var(--shell-text)]">{user?.username}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF8A00]">{roleLabel}</p>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-50">
            <button
              type="button"
              onClick={() => { setOpen(false); navigate(profilePath); }}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-700"
            >
              <UserIcon className="w-4 h-4" /> Profile
            </button>
            {settingsPath && (
              <button
                type="button"
                onClick={() => { setOpen(false); navigate(settingsPath); }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-700"
              >
                <Settings className="w-4 h-4" /> Settings
              </button>
            )}
            <div className="border-t border-gray-100 my-1" />
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--shell-text-muted)] hover:text-red-500 border border-[var(--shell-border)] rounded-lg bg-[var(--shell-surface)]"
      >
        <LogOut className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
