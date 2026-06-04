export const WS_EVENTS = {
  DETECTION_NEW: 'detection.new',
  DETECTION_UPDATED: 'detection.updated',
  DETECTION_RESOLVED: 'detection.resolved',
  DETECTION_ESCALATED: 'detection.escalated',
  DETECTION_SNAPSHOT: 'detection.snapshot',
  DETECTION_DIAGNOSTICS: 'detection.diagnostics',
  DETECTION_FRAME: 'detection.frame',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

export const TYPE_LABELS = {
  crowd: 'Crowd',
  queue: 'Queue',
  intrusion: 'Intrusion',
  smoking: 'Smoking',
  violence: 'Violence',
  ppe: 'PPE',
  occupancy: 'Occupancy',
};

export const STATE_CONFIG = {
  detected: { label: 'Detected', className: 'bg-blue-500/10 text-blue-600 border-blue-200' },
  tracking: { label: 'Tracking', className: 'bg-indigo-500/10 text-indigo-600 border-indigo-200' },
  escalating: { label: 'Escalating', className: 'bg-orange-500/10 text-orange-600 border-orange-200 animate-pulse' },
  resolved: { label: 'Resolved', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
  archived: { label: 'Archived', className: 'bg-slate-500/10 text-slate-500 border-slate-200' },
  invalid: { label: 'Invalid', className: 'bg-red-500/10 text-red-500 border-red-200' },
};

export const SEVERITY_CONFIG = {
  low: { label: 'Low', className: 'bg-slate-500/10 text-slate-600 border-slate-200' },
  medium: { label: 'Medium', className: 'bg-blue-500/10 text-blue-600 border-blue-200' },
  high: { label: 'High', className: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  critical: { label: 'Critical', className: 'bg-red-500/10 text-red-600 border-red-200 animate-pulse' },
};

export function formatConfidence(value) {
  if (value == null) return '—';
  return `${Math.round(value * 100)}%`;
}

export function formatDetectedAt(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return d.toLocaleDateString();
}
