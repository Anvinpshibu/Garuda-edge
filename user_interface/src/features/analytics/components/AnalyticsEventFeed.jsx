import { BarChart3, TrendingUp, Activity, AlertTriangle } from 'lucide-react';
import { WS_EVENTS } from '@/features/analytics/constants';

const ICONS = {
  [WS_EVENTS.ANALYTICS_KPI]: TrendingUp,
  [WS_EVENTS.ANALYTICS_TREND]: BarChart3,
  [WS_EVENTS.ANALYTICS_AGGREGATION]: Activity,
  [WS_EVENTS.ANALYTICS_ALERT]: AlertTriangle,
  [WS_EVENTS.ANALYTICS_UPDATED]: Activity,
};

export default function AnalyticsEventFeed({ events = [] }) {
  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--shell-border)]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Analytics Event Stream</h3>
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
  if (p.metric_name) return `${p.analytics_type || 'metric'}: ${p.metric_name} = ${p.metric_value ?? ''}`;
  if (p.detections?.active !== undefined) return `KPI update — ${p.detections.active} active detections`;
  if (p.points) return `Trend update (${p.points.length} points)`;
  return e.type;
}
