import { Camera, MapPin, Server } from 'lucide-react';
import { DashboardMetricCard } from '@/components/layout';
import CameraHealthIndicator from './CameraHealthIndicator';
import { CAMERA_TYPE_LABELS, formatLastSeen } from '@/features/cameras/constants';

export default function CameraStatusCard({ camera, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(camera)}
      className="text-left w-full bg-[var(--shell-surface)] border border-[var(--shell-border)] rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
            <Camera className="w-5 h-5 text-[#FF8A00]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-[var(--shell-text)] truncate">{camera.name}</h3>
            <p className="text-xs text-[var(--shell-text-muted)]">{CAMERA_TYPE_LABELS[camera.type]}</p>
          </div>
        </div>
      </div>

      <CameraHealthIndicator health={camera.health} status={camera.status} compact />

      <div className="mt-4 space-y-1.5 text-xs text-[var(--shell-text-muted)]">
        <p className="flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          {camera.location || 'No location set'}
        </p>
        <p className="flex items-center gap-1.5 truncate">
          <Server className="w-3.5 h-3.5 shrink-0" />
          {camera.ipAddress || camera.rtspUrl || 'No endpoint'}
        </p>
        <p className="text-[10px] font-mono">Last seen: {formatLastSeen(camera.lastSeen)}</p>
      </div>
    </button>
  );
}

export function CameraStatsRow({ cameras }) {
  const online = cameras.filter((c) => c.status === 'online').length;
  const offline = cameras.filter((c) => c.status === 'offline' || c.status === 'error').length;
  const analytics = cameras.filter((c) => c.analyticsEnabled).length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <DashboardMetricCard icon={Camera} label="Total Cameras" value={cameras.length} tone="orange" />
      <DashboardMetricCard icon={Camera} label="Online" value={online} tone="green" />
      <DashboardMetricCard icon={Camera} label="Offline / Error" value={offline} tone="purple" />
      <DashboardMetricCard icon={Camera} label="Analytics Enabled" value={analytics} tone="blue" />
    </div>
  );
}
