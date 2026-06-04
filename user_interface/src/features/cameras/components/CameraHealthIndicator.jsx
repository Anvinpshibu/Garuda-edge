import { Activity, Wifi, WifiOff } from 'lucide-react';
import { getHealthTone } from '@/features/cameras/constants';
import CameraStatusBadge from './CameraStatusBadge';

export default function CameraHealthIndicator({ health, status, compact = false }) {
  const score = health?.score ?? 0;
  const Icon = status === 'online' ? Wifi : WifiOff;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <CameraStatusBadge status={status} />
        <span className={`text-xs font-bold ${getHealthTone(score)}`}>{score}%</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg bg-[var(--shell-surface-muted)] ${getHealthTone(score)}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className={`text-lg font-black ${getHealthTone(score)}`}>{score}%</span>
          <CameraStatusBadge status={status} />
        </div>
        <p className="text-xs text-[var(--shell-text-muted)] flex items-center gap-1 mt-0.5">
          <Activity className="w-3 h-3" />
          {health?.latencyMs != null ? `${health.latencyMs}ms latency` : 'No latency data'}
          {health?.fps != null && ` · ${health.fps} FPS`}
        </p>
      </div>
    </div>
  );
}
