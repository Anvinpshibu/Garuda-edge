import { Activity, HeartPulse, AlertTriangle, Wrench, RefreshCw } from 'lucide-react';
import { WS_EVENTS } from '@/features/health/constants';

const ICONS = {
  [WS_EVENTS.EDGE_HEALTH]: HeartPulse,
  [WS_EVENTS.EDGE_METRICS]: Activity,
  [WS_EVENTS.EDGE_ALERT]: AlertTriangle,
  [WS_EVENTS.SERVICE_STATUS]: Wrench,
  [WS_EVENTS.RECOVERY_EVENT]: RefreshCw,
  [WS_EVENTS.DIAGNOSTICS_UPDATED]: Wrench,
};

export default function HealthEventFeed({ events = [] }) {
  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--shell-border)]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Health Event Stream</h3>
      </div>
      <div className="max-h-48 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {events.length === 0 ? (
          <p className="text-xs text-center py-6 text-[var(--shell-text-muted)]">No events yet</p>
        ) : (
          events.map((e) => {
            const Icon = ICONS[e.type] || Activity;
            return (
              <div key={e.id || `${e.type}-${e.timestamp}`} className="flex items-start gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--shell-surface-muted)]">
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
  if (p.health_state) return `Edge health: ${p.health_state}`;
  if (p.alerts?.length) return `${p.alerts.length} health alert(s)`;
  if (p.message) return p.message;
  return e.type;
}
