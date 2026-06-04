import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function RuntimeDiagnosticsModal({ open, onOpenChange, diagnostics, loading }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Runtime Diagnostics</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#FF8A00]" /></div>
        ) : diagnostics ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--shell-surface-muted)]">
              <p className="text-sm font-bold">Health Score: {diagnostics.health_score}%</p>
              <p className="text-xs text-[var(--shell-text-muted)] mt-1">Engine: {diagnostics.runtime?.engine} v{diagnostics.runtime?.engine_version}</p>
            </div>

            <div className="space-y-2">
              {Object.entries(diagnostics.diagnostics || {}).map(([key, check]) => (
                <DiagnosticRow key={key} name={key.replace(/_/g, ' ')} check={check} />
              ))}
            </div>

            {diagnostics.recent_logs?.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-2">Recent Logs</p>
                {diagnostics.recent_logs.slice(0, 5).map((log) => (
                  <p key={log.id} className="text-xs font-mono text-[var(--shell-text-muted)] truncate">[{log.level}] {log.message}</p>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-[var(--shell-text-muted)] py-8 text-center">No diagnostics available</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DiagnosticRow({ name, check }) {
  const ok = check?.status === 'connected' || check?.status === 'ok' || check?.status === 'ready' || check?.status === 'active' || check?.status === 'standalone';
  const Icon = ok ? CheckCircle : check?.status === 'disconnected' ? XCircle : AlertCircle;
  const tone = ok ? 'text-emerald-500' : 'text-amber-500';

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-[var(--shell-border)]">
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${tone}`} />
      <div>
        <p className="text-sm font-semibold capitalize">{name}</p>
        <p className="text-xs text-[var(--shell-text-muted)]">{check?.message}</p>
      </div>
    </div>
  );
}
