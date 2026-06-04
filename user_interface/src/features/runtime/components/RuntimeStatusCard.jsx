import { Zap, Server } from 'lucide-react';
import RuntimeStatusBadge from './RuntimeStatusBadge';
import { formatUptime } from '@/features/runtime/constants';

export default function RuntimeStatusCard({ runtime, metrics }) {
  if (!runtime) return null;

  return (
    <div className="p-5 rounded-2xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center">
            <Zap className="w-6 h-6 text-[#FF8A00]" />
          </div>
          <div>
            <h3 className="font-bold text-[var(--shell-text)]">{runtime.engine}</h3>
            <p className="text-xs text-[var(--shell-text-muted)]">v{runtime.engine_version}</p>
          </div>
        </div>
        <RuntimeStatusBadge state={runtime.state} />
      </div>

      <p className="text-sm text-[var(--shell-text-muted)] mb-4">{runtime.message}</p>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <Info label="Edge Node" value={runtime.edge_node_id} icon={Server} />
        <Info label="Uptime" value={formatUptime(metrics?.runtime_uptime_seconds)} />
        <Info label="Backends" value={runtime.backends?.join(', ')} />
        <Info label="Crash / Recovery" value={`${runtime.crash_count} / ${runtime.recovery_count}`} />
      </div>
    </div>
  );
}

function Info({ label, value, icon: Icon }) {
  return (
    <div className="p-2.5 rounded-lg bg-[var(--shell-surface-muted)]">
      <p className="text-[10px] uppercase tracking-wider text-[var(--shell-text-muted)] font-bold flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />}{label}
      </p>
      <p className="font-mono text-[var(--shell-text)] mt-0.5 truncate">{value || '—'}</p>
    </div>
  );
}
