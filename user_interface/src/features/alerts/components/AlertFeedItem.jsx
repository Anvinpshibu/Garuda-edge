import { MapPin, Clock, ChevronRight } from 'lucide-react';
import AlertSeverityBadge from './AlertSeverityBadge';
import { AlertStatusBadge } from './AlertStatusBadge';
import { formatTriggeredAt } from '@/features/alerts/constants';

export default function AlertFeedItem({ alert, onClick, active }) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(alert)}
      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
        active ? 'border-[#FF8A00] bg-orange-50/50 ring-1 ring-[#FF8A00]/30' : 'border-[var(--shell-border)] bg-[var(--shell-surface)] hover:bg-[var(--shell-surface-muted)]'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="font-semibold text-sm text-[var(--shell-text)] line-clamp-1">{alert.title}</p>
        <ChevronRight className="w-4 h-4 text-[var(--shell-text-muted)] shrink-0" />
      </div>
      <p className="text-xs text-[var(--shell-text-muted)] line-clamp-2 mb-3">{alert.message}</p>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <AlertSeverityBadge severity={alert.severity} />
        <AlertStatusBadge status={alert.status} />
      </div>
      <div className="flex items-center justify-between text-[10px] text-[var(--shell-text-muted)]">
        <span className="flex items-center gap-1 truncate"><MapPin className="w-3 h-3" />{alert.cameraName || alert.location || '—'}</span>
        <span className="flex items-center gap-1 shrink-0"><Clock className="w-3 h-3" />{formatTriggeredAt(alert.triggeredAt)}</span>
      </div>
    </button>
  );
}
