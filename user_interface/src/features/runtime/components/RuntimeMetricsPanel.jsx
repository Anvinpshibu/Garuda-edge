import { Cpu, Microchip, MemoryStick, Zap, Activity, Clock, Layers, Gauge } from 'lucide-react';
import { metricTone, formatUptime } from '@/features/runtime/constants';

export default function RuntimeMetricsPanel({ metrics, runtime }) {
  if (!metrics) return null;

  const items = [
    { icon: Microchip, label: 'GPU Usage', value: `${metrics.gpu_usage}%`, raw: metrics.gpu_usage, color: metricTone(metrics.gpu_usage) },
    { icon: Cpu, label: 'CPU Usage', value: `${metrics.cpu_usage}%`, raw: metrics.cpu_usage, color: metricTone(metrics.cpu_usage) },
    { icon: MemoryStick, label: 'RAM Usage', value: `${metrics.ram_usage}%`, raw: metrics.ram_usage, color: metricTone(metrics.ram_usage) },
    { icon: Zap, label: 'Inference FPS', value: metrics.inference_fps, color: 'text-[#FF8A00]' },
    { icon: Activity, label: 'Pipeline Latency', value: `${metrics.pipeline_latency_ms}ms`, color: 'text-blue-500' },
    { icon: Layers, label: 'Queue Depth', value: metrics.queue_depth, color: metricTone(metrics.queue_depth, 30, 60) },
    { icon: Gauge, label: 'Active Pipelines', value: metrics.active_pipelines, color: 'text-emerald-500' },
    { icon: Clock, label: 'Uptime', value: formatUptime(metrics.runtime_uptime_seconds), color: 'text-slate-500' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map(({ icon: Icon, label, value, color }) => (
        <div key={label} className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
          <div className="flex items-center gap-2 mb-2">
            <Icon className="w-4 h-4 text-[var(--shell-text-muted)]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">{label}</span>
          </div>
          <p className={`text-xl font-black font-mono ${color}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}

export function MetricBar({ label, value, icon: Icon }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-[var(--shell-text-muted)] flex items-center gap-1">
          {Icon && <Icon className="w-3.5 h-3.5" />}{label}
        </span>
        <span className={`text-xs font-bold font-mono ${metricTone(value)}`}>{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-[var(--shell-surface-muted)] overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${value >= 90 ? 'bg-red-500' : value >= 75 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  );
}
