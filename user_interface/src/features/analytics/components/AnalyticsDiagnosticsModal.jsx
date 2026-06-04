import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

export default function AnalyticsDiagnosticsModal({ open, onOpenChange, diagnostics, loading }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Analytics Engine Diagnostics</DialogTitle></DialogHeader>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#FF8A00]" /></div>
        ) : diagnostics ? (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[var(--shell-surface-muted)]">
              <p className="font-bold capitalize">{diagnostics.engine?.status} engine</p>
              <p className="text-xs text-[var(--shell-text-muted)] mt-1">{diagnostics.engine?.message}</p>
              <p className="text-xs mt-2">Interval: {diagnostics.engine?.aggregation_interval_ms}ms</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Stored Metrics" value={diagnostics.stats?.stored_metrics} />
              <Stat label="Last Hour" value={diagnostics.stats?.metrics_last_hour} />
              <Stat label="Cache Entries" value={diagnostics.cache?.entries} />
              <Stat label="Active Detections" value={diagnostics.stats?.kpis?.detections?.active} />
            </div>
            <div className="space-y-1 text-xs text-[var(--shell-text-muted)]">
              <p>{diagnostics.integrations?.bi_export?.message}</p>
              <p>{diagnostics.integrations?.forecasting?.message}</p>
              <p>{diagnostics.integrations?.heatmap?.message}</p>
            </div>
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
