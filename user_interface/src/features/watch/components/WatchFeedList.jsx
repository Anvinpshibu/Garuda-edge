import { Activity } from 'lucide-react';
import { PageEmptyState } from '@/components/layout';

export default function WatchFeedList({ items, emptyTitle = 'No events yet', emptyDescription = 'Edge events will appear here when ingested.' }) {
  if (!items.length) {
    return (
      <PageEmptyState
        icon={Activity}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="space-y-2 max-h-[560px] overflow-y-auto custom-scrollbar">
      {items.map((item) => (
        <div
          key={item.id}
          className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]"
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p className="font-semibold text-sm text-[var(--shell-text)]">{item.title}</p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--shell-text-muted)] mt-1">
                {item.featureKey || item.type}
              </p>
            </div>
            <span className="text-[10px] text-[var(--shell-text-muted)] shrink-0">
              {formatTime(item.eventAt)}
            </span>
          </div>
          {item.message && (
            <p className="text-xs text-[var(--shell-text-muted)] mb-2">{item.message}</p>
          )}
          {item.payload && Object.keys(item.payload).length > 0 && (
            <pre className="text-[10px] bg-[var(--shell-surface-muted)] rounded-lg p-2 overflow-x-auto text-[var(--shell-text-muted)]">
              {JSON.stringify(item.payload, null, 2)}
            </pre>
          )}
          {item.media?.storage_path && (
            <p className="text-[10px] text-[var(--shell-text-muted)] mt-2 truncate">
              Media: {item.media.storage_path}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function formatTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString();
}
