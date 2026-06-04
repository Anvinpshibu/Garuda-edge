import { Activity, Gauge, Timer, WifiOff } from 'lucide-react';
import { DashboardPanel } from '@/components/layout';

function Metric({ icon: Icon, label, value, unit, tone = 'default' }) {
  const tones = {
    default: 'text-[var(--shell-text)]',
    good: 'text-emerald-600',
    warn: 'text-amber-600',
    bad: 'text-red-500',
  };

  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-bg)] p-3">
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--shell-text-muted)] mb-1">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <p className={`text-xl font-bold tabular-nums ${tones[tone]}`}>
        {value ?? '—'}
        {unit && value != null ? <span className="text-xs font-medium ml-1 opacity-70">{unit}</span> : null}
      </p>
    </div>
  );
}

export default function PipelineMetricsPanel({ pipeline, compact = false }) {
  if (!pipeline) {
    return (
      <div className="text-xs text-[var(--shell-text-muted)] italic">
        Pipeline not running — start to view live metrics.
      </div>
    );
  }

  const latencyTone = pipeline.latency_ms > 500 ? 'bad' : pipeline.latency_ms > 200 ? 'warn' : 'good';
  const fpsTone = pipeline.inference_fps > 0 ? 'good' : 'warn';
  const reconnectTone = pipeline.reconnect_count > 3 ? 'bad' : pipeline.reconnect_count > 0 ? 'warn' : 'good';

  const grid = (
    <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
      <Metric icon={Gauge} label="Inference FPS" value={pipeline.inference_fps} tone={fpsTone} />
      <Metric icon={Activity} label="Capture FPS" value={pipeline.capture_fps} tone={fpsTone} />
      <Metric icon={Timer} label="Latency" value={pipeline.latency_ms} unit="ms" tone={latencyTone} />
      <Metric icon={WifiOff} label="Reconnects" value={pipeline.reconnect_count ?? 0} tone={reconnectTone} />
    </div>
  );

  if (compact) return grid;

  return (
    <DashboardPanel title="Pipeline Metrics" description={`State: ${pipeline.state || 'unknown'}`}>
      {grid}
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--shell-text-muted)]">
        <span>Uptime: {pipeline.uptime_sec ?? 0}s</span>
        <span>Detections: {pipeline.total_detections ?? 0}</span>
        <span>Grabber: {pipeline.grabber_state || '—'}</span>
      </div>
    </DashboardPanel>
  );
}
