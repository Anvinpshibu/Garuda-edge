import { HEALTH_STATE_CONFIG } from '@/features/health/constants';

export default function HealthStateBadge({ state }) {
  const config = HEALTH_STATE_CONFIG[state] || HEALTH_STATE_CONFIG.healthy;
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${config.className}`}>
      {config.label}
    </span>
  );
}
