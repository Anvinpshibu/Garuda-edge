export const WS_EVENTS = {
  RUNTIME_STATUS: 'runtime.status',
  PIPELINE_STATUS: 'pipeline.status',
  RUNTIME_METRICS: 'runtime.metrics',
  RUNTIME_ALERT: 'runtime.alert',
  RUNTIME_LOGS: 'runtime.logs',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

export const RUNTIME_STATE_CONFIG = {
  starting: { label: 'Starting', className: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  initializing: { label: 'Initializing', className: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' },
  running: { label: 'Running', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
  degraded: { label: 'Degraded', className: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  reconnecting: { label: 'Reconnecting', className: 'bg-orange-500/10 text-orange-400 border-orange-500/30 animate-pulse' },
  stopped: { label: 'Stopped', className: 'bg-slate-500/10 text-slate-400 border-slate-500/30' },
  crashed: { label: 'Crashed', className: 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse' },
};

export const PIPELINE_STATE_CONFIG = {
  idle: { label: 'Idle', className: 'text-slate-400' },
  starting: { label: 'Starting', className: 'text-blue-400' },
  running: { label: 'Running', className: 'text-emerald-400' },
  degraded: { label: 'Degraded', className: 'text-amber-400' },
  stopped: { label: 'Stopped', className: 'text-slate-400' },
  crashed: { label: 'Crashed', className: 'text-red-400' },
  recovering: { label: 'Recovering', className: 'text-orange-400' },
};

export function formatUptime(seconds) {
  if (!seconds) return '0m';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function metricTone(value, warn = 75, crit = 90) {
  if (value >= crit) return 'text-red-500';
  if (value >= warn) return 'text-amber-500';
  return 'text-emerald-500';
}
