import { Activity, Users, Clock, Gauge } from 'lucide-react';

export default function RealtimeMetricsPanel({ realtime, kpis }) {
  const data = realtime || {
    occupancy_pct: kpis?.occupancy?.current_pct,
    crowd_density: kpis?.crowd?.density_index,
    queue_wait_min: kpis?.queue?.avg_wait_min,
    active_detections: kpis?.detections?.active,
    active_alerts: kpis?.alerts?.active,
    camera_uptime_pct: kpis?.cameras?.uptime_pct,
  };

  const items = [
    { icon: Users, label: 'Occupancy', value: `${data.occupancy_pct ?? 0}%` },
    { icon: Activity, label: 'Crowd Density', value: data.crowd_density ?? 0 },
    { icon: Clock, label: 'Queue Wait', value: `${data.queue_wait_min ?? 0}m` },
    { icon: Gauge, label: 'Uptime', value: `${data.camera_uptime_pct ?? 0}%` },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <div key={item.label} className="p-3 rounded-xl bg-[var(--shell-surface-muted)] border border-[var(--shell-border)]">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[var(--shell-text-muted)]">
            <item.icon className="w-3 h-3" /> {item.label}
          </div>
          <p className="text-xl font-black font-mono mt-1 text-[#FF8A00]">{item.value}</p>
        </div>
      ))}
      {data.updated_at && (
        <p className="col-span-2 text-[9px] font-mono text-[var(--shell-text-muted)]">
          Updated {new Date(data.updated_at).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
