import { Camera, MapPin } from 'lucide-react';

export default function CameraAnalyticsPanel({ cameras = [] }) {
  if (!cameras.length) {
    return <p className="text-xs text-[var(--shell-text-muted)] text-center py-6">No camera analytics</p>;
  }

  return (
    <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
      {cameras.map((c) => (
        <div key={c.cameraId} className="p-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-sm font-semibold truncate flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-[var(--shell-text-muted)]" />
              {c.cameraName}
            </p>
            <span className={`text-[10px] font-bold uppercase ${c.status === 'online' ? 'text-emerald-600' : 'text-slate-400'}`}>
              {c.status}
            </span>
          </div>
          <p className="text-[10px] text-[var(--shell-text-muted)] flex items-center gap-1 mb-2">
            <MapPin className="w-3 h-3" /> {c.location || '—'}
          </p>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Detections" value={c.detections24h} />
            <Stat label="Alerts" value={c.alerts24h} />
            <Stat label="Occupancy" value={`${c.occupancyPct}%`} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-[9px] uppercase text-[var(--shell-text-muted)]">{label}</p>
      <p className="text-sm font-black font-mono text-[#FF8A00]">{value ?? 0}</p>
    </div>
  );
}
