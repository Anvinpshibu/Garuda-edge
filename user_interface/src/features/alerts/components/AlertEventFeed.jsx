import { Activity, AlertTriangle, CheckCircle, ArrowUpRight, FileText } from 'lucide-react';
import { WS_EVENTS } from '@/features/alerts/constants';

const ICONS = {
  [WS_EVENTS.ALERT_NEW]: AlertTriangle,
  [WS_EVENTS.ALERT_ACKNOWLEDGED]: CheckCircle,
  [WS_EVENTS.ALERT_ESCALATED]: ArrowUpRight,
  [WS_EVENTS.ALERT_RESOLVED]: CheckCircle,
  [WS_EVENTS.INCIDENT_CREATED]: FileText,
  [WS_EVENTS.INCIDENT_NOTE]: FileText,
};

export default function AlertEventFeed({ events = [] }) {
  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--shell-border)]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Alert Event Stream</h3>
      </div>
      <div className="max-h-48 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {events.length === 0 ? (
          <p className="text-xs text-center py-6 text-[var(--shell-text-muted)]">No events yet</p>
        ) : (
          events.map((e) => {
            const Icon = ICONS[e.type] || Activity;
            return (
              <div key={e.id} className="flex items-start gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--shell-surface-muted)]">
                <Icon className="w-3.5 h-3.5 text-[var(--shell-text-muted)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold truncate">{label(e)}</p>
                  <p className="text-[9px] font-mono text-[var(--shell-text-muted)]">{e.timestamp ? new Date(e.timestamp).toLocaleTimeString() : ''}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function label(e) {
  const p = e.payload || {};
  if (p.title) return p.title;
  if (p.incident_id) return `Incident ${p.incident_id.slice(-8)}`;
  if (p.alert_id) return `Alert ${p.alert_id.slice(-8)}`;
  return e.type;
}
