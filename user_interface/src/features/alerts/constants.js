export const WS_EVENTS = {
  ALERT_NEW: 'alert.new',
  ALERT_UPDATED: 'alert.updated',
  ALERT_ACKNOWLEDGED: 'alert.acknowledged',
  ALERT_ESCALATED: 'alert.escalated',
  ALERT_RESOLVED: 'alert.resolved',
  INCIDENT_CREATED: 'incident.created',
  INCIDENT_UPDATED: 'incident.updated',
  INCIDENT_RESOLVED: 'incident.resolved',
  INCIDENT_NOTE: 'incident.note',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

export const SEVERITY_CONFIG = {
  low: { label: 'Low', className: 'bg-slate-500/10 text-slate-600 border-slate-200' },
  medium: { label: 'Medium', className: 'bg-blue-500/10 text-blue-600 border-blue-200' },
  high: { label: 'High', className: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  critical: { label: 'Critical', className: 'bg-red-500/10 text-red-600 border-red-200 animate-pulse' },
};

export const ALERT_STATUS_CONFIG = {
  active: { label: 'Active', className: 'bg-red-500/10 text-red-600 border-red-200' },
  acknowledged: { label: 'Acknowledged', className: 'bg-blue-500/10 text-blue-600 border-blue-200' },
  escalating: { label: 'Escalating', className: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  resolved: { label: 'Resolved', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
  archived: { label: 'Archived', className: 'bg-slate-500/10 text-slate-500 border-slate-200' },
  suppressed: { label: 'Suppressed', className: 'bg-purple-500/10 text-purple-600 border-purple-200' },
};

export const INCIDENT_STATUS_CONFIG = {
  open: { label: 'Open', className: 'text-red-500' },
  investigating: { label: 'Investigating', className: 'text-amber-500' },
  escalated: { label: 'Escalated', className: 'text-orange-500' },
  resolved: { label: 'Resolved', className: 'text-emerald-500' },
  closed: { label: 'Closed', className: 'text-slate-500' },
};

export function formatTriggeredAt(iso) {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
