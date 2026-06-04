import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

export default function AlertDiagnosticsModal({ open, onOpenChange, diagnostics, loading }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Alert Engine Diagnostics</DialogTitle></DialogHeader>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#FF8A00]" /></div>
        ) : diagnostics ? (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[var(--shell-surface-muted)]">
              <p className="font-bold">{diagnostics.engine?.status} engine</p>
              <p className="text-xs text-[var(--shell-text-muted)] mt-1">{diagnostics.engine?.message}</p>
              <p className="text-xs mt-2">Policy: {diagnostics.engine?.escalation_policy}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Total Alerts" value={diagnostics.stats?.total} />
              <Stat label="Active" value={diagnostics.stats?.active} />
              <Stat label="Last Hour" value={diagnostics.last_hour_alerts} />
              <Stat label="Open Incidents" value={diagnostics.open_incidents} />
            </div>
            <p className="text-xs text-[var(--shell-text-muted)]">{diagnostics.integrations?.ticketing?.message}</p>
          </div>
        ) : null}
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

export function AlertStatsRow({ stats }) {
  if (!stats) return null;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard label="Total Alerts" value={stats.total} />
      <StatCard label="Active" value={stats.active} tone="red" />
      <StatCard label="Critical" value={stats.by_severity?.critical || 0} tone="orange" />
      <StatCard label="Acknowledged" value={stats.by_status?.acknowledged || 0} />
    </div>
  );
}

function StatCard({ label, value, tone }) {
  const color = tone === 'red' ? 'text-red-500' : tone === 'orange' ? 'text-[#FF8A00]' : 'text-[var(--shell-text)]';
  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <p className="text-[10px] uppercase font-bold text-[var(--shell-text-muted)]">{label}</p>
      <p className={`text-2xl font-black font-mono ${color}`}>{value ?? 0}</p>
    </div>
  );
}
