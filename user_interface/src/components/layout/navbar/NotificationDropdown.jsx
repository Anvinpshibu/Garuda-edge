import { Bell, CheckCheck } from 'lucide-react';
import useNotificationStore from '@/store/useNotificationStore';

const SEVERITY_STYLES = {
  critical: 'bg-red-500/10 text-red-500 border-red-500/20',
  warning: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  info: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
};

function formatTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export default function NotificationDropdown() {
  const notifications = useNotificationStore((s) => s.notifications);
  const panelOpen = useNotificationStore((s) => s.panelOpen);
  const togglePanel = useNotificationStore((s) => s.togglePanel);
  const setPanelOpen = useNotificationStore((s) => s.setPanelOpen);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const unreadCount = useNotificationStore((s) => s.unreadCount());

  return (
    <div className="relative">
      <button
        type="button"
        onClick={togglePanel}
        className="relative p-2 rounded-lg text-[var(--shell-text-muted)] hover:text-[var(--shell-text)] hover:bg-[var(--shell-surface-muted)] transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#FF8A00] text-[9px] font-bold text-white flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {panelOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPanelOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-[var(--shell-surface)] border border-[var(--shell-border)] rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--shell-border)]">
              <div>
                <h3 className="text-sm font-bold text-[var(--shell-text)]">Notifications</h3>
                <p className="text-xs text-[var(--shell-text-muted)]">{unreadCount} unread</p>
              </div>
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00] hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-sm text-center text-[var(--shell-text-muted)]">
                  No notifications
                </p>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markAsRead(n.id)}
                    className={[
                      'w-full text-left px-4 py-3 border-b border-[var(--shell-border)] last:border-0 hover:bg-[var(--shell-surface-muted)] transition-colors cursor-pointer',
                      !n.read ? 'bg-[var(--shell-surface-muted)]/50' : '',
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span
                        className={[
                          'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border',
                          SEVERITY_STYLES[n.severity] || SEVERITY_STYLES.info,
                        ].join(' ')}
                      >
                        {n.severity}
                      </span>
                      <span className="text-[10px] text-[var(--shell-text-muted)] shrink-0">
                        {formatTime(n.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[var(--shell-text)]">{n.title}</p>
                    <p className="text-xs text-[var(--shell-text-muted)] mt-0.5 line-clamp-2">{n.message}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
