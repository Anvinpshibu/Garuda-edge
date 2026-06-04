import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

export default function DetectionDiagnosticsModal({ open, onOpenChange, diagnostics, loading }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detection Engine Diagnostics</DialogTitle>
        </DialogHeader>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#FF8A00]" /></div>
        ) : diagnostics ? (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[var(--shell-surface-muted)]">
              <p className="font-bold">{diagnostics.engine?.status} engine</p>
              <p className="text-xs text-[var(--shell-text-muted)] mt-1">{diagnostics.engine?.message}</p>
              <p className="text-xs font-mono mt-2">Backends: {(diagnostics.engine?.backends || []).join(', ')}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Total" value={diagnostics.stats?.total} />
              <Stat label="Active" value={diagnostics.stats?.active} />
              <Stat label="Last Hour" value={diagnostics.last_hour_count} />
            </div>
            <p className="text-xs text-[var(--shell-text-muted)]">{diagnostics.overlay?.message}</p>
            <p className="text-xs text-[var(--shell-text-muted)]">{diagnostics.export?.message}</p>
          </div>
        ) : (
          <p className="text-center py-8 text-[var(--shell-text-muted)]">No diagnostics</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value }) {
  return (
    <div className="p-3 rounded-lg border border-[var(--shell-border)]">
      <p className="text-[10px] uppercase text-[var(--shell-text-muted)]">{label}</p>
      <p className="text-lg font-black font-mono">{value ?? '—'}</p>
    </div>
  );
}

export function DetectionStatsRow({ stats }) {
  if (!stats) return null;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard label="Total Detections" value={stats.total} />
      <StatCard label="Active" value={stats.active} tone="orange" />
      <StatCard label="High/Critical" value={(stats.by_severity?.high || 0) + (stats.by_severity?.critical || 0)} tone="red" />
      <StatCard label="Types" value={Object.keys(stats.by_type || {}).length} />
    </div>
  );
}

function StatCard({ label, value, tone }) {
  const color = tone === 'red' ? 'text-red-500' : tone === 'orange' ? 'text-[#FF8A00]' : 'text-[var(--shell-text)]';
  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <p className="text-[10px] uppercase tracking-wider text-[var(--shell-text-muted)] font-bold">{label}</p>
      <p className={`text-2xl font-black font-mono mt-1 ${color}`}>{value ?? 0}</p>
    </div>
  );
}
