import { Activity, BrainCircuit, Gauge } from 'lucide-react';

export default function InferenceMetricsBadge({ overlay, metrics, compact = false }) {
  const fps = overlay?.inference_fps ?? metrics?.metrics?.inference_fps;
  const latency = overlay?.latency_ms ?? metrics?.metrics?.latency_ms;
  const counts = overlay?.counts || {};
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  if (fps == null && latency == null && total === 0) return null;

  if (compact) {
    return (
      <div className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-300">
        {fps != null && <span>{fps.toFixed(1)} inf/s</span>}
        {latency != null && <span>{Math.round(latency)}ms</span>}
        {total > 0 && <span className="text-[#FF8A00]">{total} det</span>}
      </div>
    );
  }

  return (
    <div className="absolute top-2 right-2 flex flex-col gap-1 z-[6] pointer-events-none">
      <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 border border-emerald-500/30 text-[9px] font-mono text-emerald-300">
        <BrainCircuit className="w-3 h-3" />
        YOLOv8
      </div>
      {(fps != null || latency != null) && (
        <div className="flex gap-1">
          {fps != null && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-slate-300">
              <Gauge className="w-2.5 h-2.5" />{fps.toFixed(1)} FPS
            </span>
          )}
          {latency != null && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-slate-300">
              <Activity className="w-2.5 h-2.5" />{Math.round(latency)}ms
            </span>
          )}
        </div>
      )}
      {total > 0 && (
        <div className="flex flex-wrap gap-1 justify-end">
          {Object.entries(counts).map(([label, count]) => (
            <span key={label} className="px-1.5 py-0.5 rounded bg-[#FF8A00]/20 border border-[#FF8A00]/40 text-[9px] font-bold uppercase text-[#FF8A00]">
              {label} ×{count}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
