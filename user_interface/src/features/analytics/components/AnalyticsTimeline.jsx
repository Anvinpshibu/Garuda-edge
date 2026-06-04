import { TYPE_LABELS } from '@/features/analytics/constants';

export default function AnalyticsTimeline({ timeline = [] }) {
  if (!timeline.length) {
    return <p className="text-xs text-[var(--shell-text-muted)] text-center py-6">No timeline events</p>;
  }

  return (
    <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
      {timeline.map((e) => (
        <div key={`${e.type}-${e.id}`} className="flex items-start gap-2 p-2 rounded-lg hover:bg-[var(--shell-surface-muted)]">
          <TypeDot type={e.type} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate">{e.title}</p>
            <p className="text-[10px] text-[var(--shell-text-muted)] capitalize">{e.type}{e.severity ? ` · ${e.severity}` : ''}</p>
            <p className="text-[9px] font-mono text-[var(--shell-text-muted)]">{new Date(e.at).toLocaleString()}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function TypeDot({ type }) {
  const colors = { detection: 'bg-[#FF8A00]', alert: 'bg-red-500', analytics: 'bg-blue-500' };
  return <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${colors[type] || 'bg-slate-400'}`} />;
}

export function AnalyticsTypeBreakdown({ byType = {} }) {
  const entries = Object.entries(byType);
  if (!entries.length) return null;

  return (
    <div className="space-y-2">
      {entries.map(([type, data]) => (
        <div key={type} className="flex items-center justify-between p-2 rounded-lg bg-[var(--shell-surface-muted)]">
          <span className="text-xs font-semibold">{TYPE_LABELS[type] || type}</span>
          <span className="text-xs font-mono text-[#FF8A00]">{data.latest_value ?? 0}</span>
        </div>
      ))}
    </div>
  );
}
