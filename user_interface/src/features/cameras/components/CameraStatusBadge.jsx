import { CAMERA_STATUS_CONFIG, getHealthTone } from '@/features/cameras/constants';

const HEALTH_BADGE = {
  healthy: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
  degraded: 'bg-amber-500/10 text-amber-600 border-amber-200',
  critical: 'bg-red-500/10 text-red-600 border-red-200',
};

export default function CameraStatusBadge({ status, pipeline }) {
  let resolved = status;
  if (pipeline?.state === 'reconnecting') resolved = 'reconnecting';
  else if (pipeline?.state === 'live') resolved = 'online';
  else if (pipeline?.state === 'failed') resolved = 'error';

  const config = CAMERA_STATUS_CONFIG[resolved] || CAMERA_STATUS_CONFIG.inactive;

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border',
        config.className,
      ].join(' ')}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {config.label}
    </span>
  );
}

export function CameraHealthBadge({ health, pipeline }) {
  const key = pipeline?.health || 'critical';
  const normalized = key === 'healthy' ? 'healthy' : key === 'degraded' ? 'degraded' : 'critical';
  const cls = HEALTH_BADGE[normalized];

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${cls}`}>
      {normalized}
    </span>
  );
}

export function CameraHealthScore({ health }) {
  const score = health?.score ?? 0;
  return <span className={`text-sm font-bold tabular-nums ${getHealthTone(score)}`}>{score}%</span>;
}
