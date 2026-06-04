import { ALERT_STATUS_CONFIG, INCIDENT_STATUS_CONFIG } from '@/features/alerts/constants';

export function AlertStatusBadge({ status }) {
  const config = ALERT_STATUS_CONFIG[status] || ALERT_STATUS_CONFIG.active;
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${config.className}`}>
      {config.label}
    </span>
  );
}

export function IncidentStatusBadge({ status }) {
  const config = INCIDENT_STATUS_CONFIG[status] || INCIDENT_STATUS_CONFIG.open;
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider ${config.className}`}>
      {config.label}
    </span>
  );
}
