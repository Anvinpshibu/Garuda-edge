import { RotateCcw, Square, Play, HeartPulse, Stethoscope, AlertTriangle } from 'lucide-react';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';
import RuntimeStatusBadge from './RuntimeStatusBadge';

export default function RuntimeControlPanel({ runtime, onRestart, onStop, onStart, onRecover, onDiagnostics, loading }) {
  const isCrashed = runtime?.state === 'crashed';
  const isStopped = runtime?.state === 'stopped';

  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-[var(--shell-text)]">Runtime Controls</h3>
        {runtime && <RuntimeStatusBadge state={runtime.state} />}
      </div>

      <PermissionGate
        permission={PERMISSIONS.RUNTIME_MANAGE}
        fallback={
          <p className="text-xs text-[var(--shell-text-muted)] py-2">
            View-only access — runtime control requires edge_admin role.
          </p>
        }
      >
        <div className="flex flex-wrap gap-2">
          {isStopped ? (
            <ControlBtn icon={Play} label="Start Runtime" onClick={onStart} loading={loading} />
          ) : (
            <>
              <ControlBtn icon={RotateCcw} label="Restart" onClick={onRestart} loading={loading} />
              <ControlBtn icon={Square} label="Stop" onClick={onStop} loading={loading} variant="danger" />
            </>
          )}
          {isCrashed && (
            <ControlBtn icon={HeartPulse} label="Recover" onClick={onRecover} loading={loading} tone="orange" />
          )}
          <ControlBtn icon={Stethoscope} label="Diagnostics" onClick={onDiagnostics} />
        </div>
      </PermissionGate>

      {isCrashed && (
        <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-100 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-xs text-red-700">Runtime crash detected. Use Recover to restart inference engines.</p>
        </div>
      )}
    </div>
  );
}

function ControlBtn({ icon: Icon, label, onClick, loading, variant, tone }) {
  const base = tone === 'orange'
    ? 'bg-[#FF8A00] text-white hover:bg-[#FFA733]'
    : variant === 'danger'
      ? 'border-red-200 text-red-600 hover:bg-red-50'
      : 'border-[var(--shell-border)] hover:bg-[var(--shell-surface-muted)]';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-60 ${base}`}
    >
      <Icon className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
      {label}
    </button>
  );
}
