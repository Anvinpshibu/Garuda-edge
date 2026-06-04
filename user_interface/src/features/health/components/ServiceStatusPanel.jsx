import { SERVICE_LABELS } from '@/features/health/constants';
import HealthStateBadge from './HealthStateBadge';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';

export default function ServiceStatusPanel({ services = {}, onRestart, loading }) {
  const entries = Object.entries(services);
  if (!entries.length) {
    return <p className="text-xs text-[var(--shell-text-muted)] text-center py-6">No service data</p>;
  }

  return (
    <div className="space-y-2">
      {entries.map(([id, svc]) => (
        <div key={id} className="flex items-center justify-between gap-2 p-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
          <div className="min-w-0">
            <p className="text-sm font-semibold">{SERVICE_LABELS[id] || id}</p>
            <p className="text-[10px] text-[var(--shell-text-muted)] truncate">{svc.message}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <HealthStateBadge state={mapServiceState(svc.state)} />
            <PermissionGate permission={PERMISSIONS.DIAGNOSTICS_MANAGE}>
              <button
                type="button"
                onClick={() => onRestart?.(id)}
                disabled={loading}
                className="px-2 py-1 text-[10px] font-semibold rounded border cursor-pointer hover:bg-[var(--shell-surface-muted)]"
              >
                Restart
              </button>
            </PermissionGate>
          </div>
        </div>
      ))}
    </div>
  );
}

function mapServiceState(state) {
  if (state === 'healthy') return 'healthy';
  if (state === 'degraded') return 'degraded';
  if (state === 'critical' || state === 'offline') return 'critical';
  return 'warning';
}
