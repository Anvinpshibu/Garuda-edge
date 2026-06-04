import { BrainCircuit, Cpu, Gauge, Activity } from 'lucide-react';

export default function InferenceDiagnosticsPanel({ diagnostics }) {
  if (!diagnostics?.inference && !diagnostics?.session) return null;

  const inf = diagnostics.inference || {};
  const session = inf.session || diagnostics.session;
  const service = inf.service || {};
  const metrics = session?.metrics || inf.metrics?.metrics;

  return (
    <div className="p-3 rounded-lg bg-purple-950/30 border border-purple-500/30 text-xs space-y-2">
      <p className="font-semibold text-purple-300 flex items-center gap-1.5">
        <BrainCircuit className="w-3.5 h-3.5" /> AI Inference Pipeline
      </p>

      <div className="grid grid-cols-2 gap-2">
        <Metric icon={Cpu} label="Service" value={service.status || (inf.active ? 'running' : 'offline')} />
        <Metric icon={Gauge} label="Model" value={session?.model?.model_path || 'yolov8n.pt'} />
        <Metric icon={Activity} label="Inference FPS" value={metrics?.inference_fps?.toFixed?.(1) || '—'} />
        <Metric icon={Activity} label="Latency" value={metrics?.latency_ms ? `${Math.round(metrics.latency_ms)}ms` : '—'} />
        <Metric label="Session State" value={session?.state || '—'} />
        <Metric label="Grabber" value={session?.grabber_state || '—'} />
      </div>

      {session?.model?.loaded === false && (
        <p className="text-amber-400">Model not loaded — install ultralytics and yolov8n.pt</p>
      )}
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="p-2 rounded bg-slate-800/50">
      <p className="text-[10px] uppercase tracking-wider text-slate-500 flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />} {label}
      </p>
      <p className="font-mono text-xs text-slate-200 mt-0.5 truncate">{value ?? '—'}</p>
    </div>
  );
}
