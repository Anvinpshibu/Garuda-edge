import { PanelLeftClose, PanelLeftOpen, Shield } from 'lucide-react';
import useLayoutStore from '@/store/useLayoutStore';
import DynamicSidebar from './DynamicSidebar';

export default function AppSidebar({ className = '' }) {
  const sidebarCollapsed = useLayoutStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useLayoutStore((s) => s.toggleSidebar);

  return (
    <aside
      className={[
        'flex flex-col h-full bg-[var(--shell-sidebar-bg)] border-r border-[var(--shell-sidebar-border)] transition-all duration-300',
        sidebarCollapsed ? 'w-[72px]' : 'w-64',
        className,
      ].join(' ')}
    >
      <div
        className={[
          'h-16 flex items-center border-b border-[var(--shell-sidebar-border)] shrink-0',
          sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4',
        ].join(' ')}
      >
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF8A00] to-[#FFA733] flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black text-white tracking-tight truncate">GARUDA EDGE</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-[var(--shell-sidebar-text-muted)]">
                Edge SOC
              </p>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF8A00] to-[#FFA733] flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
        )}

        {!sidebarCollapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-[var(--shell-sidebar-text-muted)] hover:text-white hover:bg-[var(--shell-sidebar-hover)] transition-colors cursor-pointer"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {sidebarCollapsed && (
        <div className="flex justify-center py-2 border-b border-[var(--shell-sidebar-border)]">
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-[var(--shell-sidebar-text-muted)] hover:text-white hover:bg-[var(--shell-sidebar-hover)] transition-colors cursor-pointer"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-hidden p-3 min-h-0">
        <DynamicSidebar />
      </div>
    </aside>
  );
}
