function formatSyncTime(timestamp) {
  if (!timestamp) return '—';
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function AutoRefreshIndicator({ lastRefreshedAt, isPaused, isRefreshing, intervalMs }) {
  const intervalSec = intervalMs ? Math.round(intervalMs / 1000) : null;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold rounded-lg border border-[var(--shell-border)] bg-[var(--shell-surface)] text-[var(--shell-text-muted)]"
      title={intervalSec ? `Auto-refresh every ${intervalSec}s when tab is visible` : 'Auto-refresh active'}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isPaused ? 'bg-amber-400' : isRefreshing ? 'bg-[#FF8A00] animate-pulse' : 'bg-emerald-500'
        }`}
      />
      {isPaused ? 'Paused (tab hidden)' : isRefreshing ? 'Syncing…' : `Live · ${formatSyncTime(lastRefreshedAt)}`}
    </span>
  );
}
