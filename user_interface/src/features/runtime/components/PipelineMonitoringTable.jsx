import { RefreshCw, Square, Play, RotateCcw } from 'lucide-react';
import { PIPELINE_STATE_CONFIG } from '@/features/runtime/constants';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';

export default function PipelineMonitoringTable({ pipelines, onRestart, onStop, onStart, loadingId }) {
  if (!pipelines?.length) {
    return <p className="text-sm text-[var(--shell-text-muted)] py-8 text-center">No active pipelines</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--shell-border)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[var(--shell-surface-muted)] text-left text-xs uppercase tracking-wider text-[var(--shell-text-muted)]">
            <th className="px-4 py-3 font-bold">Pipeline</th>
            <th className="px-4 py-3 font-bold">Model</th>
            <th className="px-4 py-3 font-bold">Backend</th>
            <th className="px-4 py-3 font-bold">State</th>
            <th className="px-4 py-3 font-bold">FPS</th>
            <th className="px-4 py-3 font-bold">Latency</th>
            <th className="px-4 py-3 font-bold">Queue</th>
            <th className="px-4 py-3 font-bold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--shell-border)]">
          {pipelines.map((p) => {
            const stateConfig = PIPELINE_STATE_CONFIG[p.state] || PIPELINE_STATE_CONFIG.idle;
            const isLoading = loadingId === p.pipeline_id;
            return (
              <tr key={p.pipeline_id} className="bg-[var(--shell-surface)]">
                <td className="px-4 py-3 font-semibold">{p.name}</td>
                <td className="px-4 py-3 text-[var(--shell-text-muted)]">{p.model} {p.model_version}</td>
                <td className="px-4 py-3 text-xs font-mono text-[var(--shell-text-muted)]">{p.backend}</td>
                <td className={`px-4 py-3 font-semibold text-xs uppercase ${stateConfig.className}`}>{stateConfig.label}</td>
                <td className="px-4 py-3 font-mono">{p.inference_fps}</td>
                <td className="px-4 py-3 font-mono">{p.latency_ms}ms</td>
                <td className="px-4 py-3 font-mono">{p.queue_depth}</td>
                <td className="px-4 py-3">
                  <PermissionGate permission={PERMISSIONS.RUNTIME_MANAGE}>
                    <div className="flex items-center justify-end gap-1">
                      {p.state === 'stopped' ? (
                        <ActionBtn icon={Play} onClick={() => onStart?.(p)} loading={isLoading} title="Start" />
                      ) : (
                        <>
                          <ActionBtn icon={RefreshCw} onClick={() => onRestart?.(p)} loading={isLoading} title="Restart" />
                          <ActionBtn icon={Square} onClick={() => onStop?.(p)} loading={isLoading} title="Stop" variant="danger" />
                        </>
                      )}
                    </div>
                  </PermissionGate>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ActionBtn({ icon: Icon, onClick, loading, title, variant }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      title={title}
      className={`p-1.5 rounded-lg cursor-pointer disabled:opacity-50 ${
        variant === 'danger' ? 'hover:bg-red-50 text-red-500' : 'hover:bg-[var(--shell-surface-muted)]'
      }`}
    >
      <Icon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
    </button>
  );
}
