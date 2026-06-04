export default function SidebarSection({ icon: Icon, label, collapsed = false, children }) {
  return (
    <div className="space-y-1">
      {!collapsed && (
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 text-[var(--shell-sidebar-text-muted)]">
          <Icon className="w-3.5 h-3.5" />
          <span>{label}</span>
        </div>
      )}
      {collapsed && (
        <div className="flex justify-center py-1">
          <Icon className="w-4 h-4 text-[var(--shell-sidebar-text-muted)]" title={label} />
        </div>
      )}
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}
