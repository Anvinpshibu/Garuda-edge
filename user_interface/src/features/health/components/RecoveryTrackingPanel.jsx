import { RefreshCw } from 'lucide-react';
import HealthStateBadge from './HealthStateBadge';

export default function RecoveryTrackingPanel({ recovery, onTrigger, loading }) {
  if (!recovery) return null;

  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Recovery State</p>
        <HealthStateBadge state={recovery.state === 'stable' ? 'healthy' : recovery.state === 'incident' ? 'critical' : 'warning'} />
      </div>
      <div className="space-y-2 max-h-32 overflow-y-auto mb-3">
        {(recovery.events || []).slice(0, 5).map((e, i) => (
          <p key={i} className="text-xs text-[var(--shell-text-muted)]">
            <span className="font-mono text-[10px]">{new Date(e.at).toLocaleTimeString()}</span> — {e.message}
          </p>
        ))}
      </div>
      {onTrigger && (
        <button type="button" onClick={onTrigger} disabled={loading} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer">
          <RefreshCw className="w-3 h-3" /> Trigger Recovery
        </button>
      )}
    </div>
  );
}
