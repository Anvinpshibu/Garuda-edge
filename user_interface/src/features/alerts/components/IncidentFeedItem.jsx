import { IncidentStatusBadge } from './AlertStatusBadge';
import AlertSeverityBadge from './AlertSeverityBadge';
import { formatTriggeredAt } from '@/features/alerts/constants';

export default function IncidentFeedItem({ incident, onClick, active }) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(incident)}
      className={`w-full text-left p-3 rounded-xl border cursor-pointer transition-colors ${
        active ? 'border-[#FF8A00] bg-orange-50/30' : 'border-[var(--shell-border)] hover:bg-[var(--shell-surface-muted)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <p className="font-semibold text-sm truncate">{incident.title}</p>
        <IncidentStatusBadge status={incident.status} />
      </div>
      <div className="flex items-center gap-2">
        <AlertSeverityBadge severity={incident.severity} />
        <span className="text-[10px] text-[var(--shell-text-muted)]">{formatTriggeredAt(incident.openedAt)}</span>
      </div>
    </button>
  );
}
