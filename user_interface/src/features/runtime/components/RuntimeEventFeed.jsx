import { Activity, AlertTriangle, Cpu, ScrollText } from 'lucide-react';
import { WS_EVENTS } from '@/features/runtime/constants';

const EVENT_ICONS = {
  [WS_EVENTS.RUNTIME_STATUS]: Cpu,
  [WS_EVENTS.PIPELINE_STATUS]: Activity,
  [WS_EVENTS.RUNTIME_METRICS]: Activity,
  [WS_EVENTS.RUNTIME_ALERT]: AlertTriangle,
  [WS_EVENTS.RUNTIME_LOGS]: ScrollText,
};

export default function RuntimeEventFeed({ events = [] }) {
  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--shell-border)]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Runtime Events</h3>
      </div>
      <div className="max-h-48 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {events.length === 0 ? (
          <p className="text-xs text-[var(--shell-text-muted)] text-center py-6">Waiting for events…</p>
        ) : (
          events.map((event) => {
            const Icon = EVENT_ICONS[event.type] || Activity;
            return (
              <div key={event.id} className="flex items-start gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--shell-surface-muted)]">
                <Icon className="w-3.5 h-3.5 text-[var(--shell-text-muted)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[var(--shell-text)] truncate">{formatLabel(event)}</p>
                  <p className="text-[9px] text-[var(--shell-text-muted)] font-mono">{formatTime(event.timestamp)}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function formatLabel(event) {
  const p = event.payload || {};
  switch (event.type) {
    case WS_EVENTS.RUNTIME_STATUS: return `Runtime → ${p.state}`;
    case WS_EVENTS.PIPELINE_STATUS: return `Pipeline → ${p.state}`;
    case WS_EVENTS.RUNTIME_ALERT: return p.title || 'Runtime alert';
    case WS_EVENTS.RUNTIME_LOGS: return p.message || 'Log entry';
    default: return event.type;
  }
}

function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString();
}
