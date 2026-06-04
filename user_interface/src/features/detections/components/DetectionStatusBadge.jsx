import { STATE_CONFIG } from '@/features/detections/constants';

export default function DetectionStatusBadge({ status }) {
  const config = STATE_CONFIG[status] || STATE_CONFIG.detected;
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${config.className}`}>
      {config.label}
    </span>
  );
}
