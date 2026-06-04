import { Activity, AlertTriangle, Camera, CheckCircle } from 'lucide-react';
import { WS_EVENTS } from '@/features/detections/constants';

const ICONS = {
  [WS_EVENTS.DETECTION_NEW]: Camera,
  [WS_EVENTS.DETECTION_UPDATED]: Activity,
  [WS_EVENTS.DETECTION_ESCALATED]: AlertTriangle,
  [WS_EVENTS.DETECTION_RESOLVED]: CheckCircle,
  [WS_EVENTS.DETECTION_SNAPSHOT]: Camera,
};

export default function DetectionEventFeed({ events = [] }) {
  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--shell-border)]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Live Event Stream</h3>
      </div>
      <div className="max-h-56 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {events.length === 0 ? (
          <p className="text-xs text-center py-6 text-[var(--shell-text-muted)]">Waiting for detection events…</p>
        ) : (
          events.map((e) => {
            const Icon = ICONS[e.type] || Activity;
            return (
              <div key={e.id} className="flex items-start gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--shell-surface-muted)]">
                <Icon className="w-3.5 h-3.5 text-[var(--shell-text-muted)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold truncate">{labelFor(e)}</p>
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

function labelFor(event) {
  const p = event.payload || {};
  if (p.detection_type) return `${p.detection_type} · ${p.camera_name || p.camera_id}`;
  if (p.detection_id) return `Detection ${p.detection_id.slice(-8)} → ${p.status || event.type}`;
  return event.type;
}
