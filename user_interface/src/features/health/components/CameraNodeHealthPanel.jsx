import { Camera } from 'lucide-react';
import HealthStateBadge from './HealthStateBadge';

export default function CameraNodeHealthPanel({ cameras }) {
  const items = cameras?.items || [];
  if (!items.length) {
    return <p className="text-xs text-[var(--shell-text-muted)] text-center py-6">No cameras registered</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {items.map((c) => (
        <div key={c.camera_id} className="p-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="text-sm font-semibold truncate flex items-center gap-1">
              <Camera className="w-3.5 h-3.5" /> {c.camera_name}
            </p>
            <HealthStateBadge state={c.status === 'online' ? 'healthy' : c.status === 'error' ? 'critical' : 'warning'} />
          </div>
          <p className="text-[10px] text-[var(--shell-text-muted)]">Score: {c.health_score ?? '—'} · Analytics: {c.analytics_enabled ? 'On' : 'Off'}</p>
        </div>
      ))}
      <div className="p-3 rounded-xl border border-dashed border-[var(--shell-border)] bg-[var(--shell-surface-muted)] flex items-center justify-center">
        <p className="text-xs text-[var(--shell-text-muted)]">{cameras?.online ?? 0}/{cameras?.total ?? 0} cameras online</p>
      </div>
    </div>
  );
}

export function EdgeNodeOverview({ edge }) {
  if (!edge) return null;
  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-3">Edge Node Overview</p>
      <dl className="space-y-2 text-sm">
        <Row label="Node ID" value={edge.edgeNodeId} mono />
        <Row label="Network" value={edge.networkStatus} />
        <Row label="Recovery" value={edge.recoveryState || 'stable'} />
        <Row label="Cameras" value={`${edge.cameras?.online ?? 0} online`} />
      </dl>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-xs text-[var(--shell-text-muted)]">{label}</dt>
      <dd className={`font-semibold ${mono ? 'font-mono text-xs' : ''}`}>{value || '—'}</dd>
    </div>
  );
}
