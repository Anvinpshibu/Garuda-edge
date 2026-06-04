import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function SidebarNavItem({ to, icon: Icon, label, end = false, collapsed = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-200',
          collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
          isActive
            ? 'text-white shadow-lg shadow-orange-500/10'
            : 'text-[var(--shell-sidebar-text)] hover:bg-[var(--shell-sidebar-hover)] hover:text-white',
          isActive && 'bg-gradient-to-r from-[#FF8A00] to-[#FFA733]',
        )
      }
    >
      <Icon className="w-4 h-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </NavLink>
  );
}
