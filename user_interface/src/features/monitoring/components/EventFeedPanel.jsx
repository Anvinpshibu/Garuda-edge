import { Activity, AlertTriangle, Eye, Cpu } from 'lucide-react';
import useMonitoringStore from '@/store/useMonitoringStore';
import { WS_EVENTS } from '@/features/monitoring/constants';

const EVENT_ICONS = {
  [WS_EVENTS.CAMERA_STATUS]: Activity,
  [WS_EVENTS.STREAM_HEALTH]: Activity,
  [WS_EVENTS.ALERT_NEW]: AlertTriangle,
  [WS_EVENTS.DETECTION_NEW]: Eye,
  [WS_EVENTS.RUNTIME_STATUS]: Cpu,
};

export default function EventFeedPanel() {
  const events = useMonitoringStore((s) => s.events);
  const eventFeedOpen = useMonitoringStore((s) => s.eventFeedOpen);
  const setEventFeedOpen = useMonitoringStore((s) => s.setEventFeedOpen);

  if (!eventFeedOpen) {
    return (
      <button
        type="button"
        onClick={() => setEventFeedOpen(true)}
        className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-300 cursor-pointer"
      >
        Show event feed
      </button>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Event Feed</h3>
        <button type="button" onClick={() => setEventFeedOpen(false)} className="text-[10px] text-slate-500 hover:text-slate-300 cursor-pointer">
          Hide
        </button>
      </div>
      <div className="max-h-48 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {events.length === 0 ? (
          <p className="text-xs text-slate-600 text-center py-4">Waiting for events…</p>
        ) : (
          events.map((event) => {
            const Icon = EVENT_ICONS[event.type] || Activity;
            return (
              <div key={event.id} className="flex items-start gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-800/50">
                <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold text-slate-300 truncate">{formatEventLabel(event)}</p>
                  <p className="text-[9px] text-slate-600 font-mono">{formatTime(event.timestamp)}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function formatEventLabel(event) {
  switch (event.type) {
    case WS_EVENTS.ALERT_NEW:
      return event.payload?.title || 'New alert';
    case WS_EVENTS.DETECTION_NEW:
      return `${event.payload?.type || 'Detection'} (${Math.round((event.payload?.confidence || 0) * 100)}%)`;
    case WS_EVENTS.CAMERA_STATUS:
      return `Camera ${event.payload?.camera_id?.slice(-8)} → ${event.payload?.status}`;
    case WS_EVENTS.STREAM_HEALTH:
      return `Stream ${event.payload?.camera_id?.slice(-8)} → ${event.payload?.state}`;
    case WS_EVENTS.RUNTIME_STATUS:
      return `Runtime: ${event.payload?.pipeline || event.payload?.status}`;
    default:
      return event.type;
  }
}

function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString();
}
