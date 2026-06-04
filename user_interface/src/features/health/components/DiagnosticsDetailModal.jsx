import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Wifi } from 'lucide-react';

export default function DiagnosticsDetailModal({ open, onOpenChange, diagnostics, loading }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>System Diagnostics</DialogTitle></DialogHeader>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#FF8A00]" /></div>
        ) : diagnostics ? (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[var(--shell-surface-muted)]">
              <p className="font-bold capitalize">{diagnostics.engine?.status}</p>
              <p className="text-xs text-[var(--shell-text-muted)] mt-1">{diagnostics.engine?.message}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <HardwareBlock title="CPU" data={diagnostics.hardware?.cpu} suffix="%" field="usage" />
              <HardwareBlock title="GPU" data={diagnostics.hardware?.gpu} suffix="%" field="usage" />
              <HardwareBlock title="RAM" data={diagnostics.hardware?.ram} suffix="%" field="usage" />
              <HardwareBlock title="Temperature" value={`${diagnostics.hardware?.temperature}°C`} />
            </div>
            <div className="p-3 rounded-lg border border-dashed border-[var(--shell-border)] flex items-center gap-2">
              <Wifi className="w-4 h-4 text-[var(--shell-text-muted)]" />
              <p className="text-xs text-[var(--shell-text-muted)]">{diagnostics.network?.message}</p>
            </div>
            <div className="space-y-1 text-xs text-[var(--shell-text-muted)]">
              <p>{diagnostics.integrations?.prometheus?.message}</p>
              <p>{diagnostics.integrations?.grafana?.message}</p>
              <p>{diagnostics.integrations?.kubernetes?.message}</p>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function HardwareBlock({ title, data, value, suffix, field }) {
  const display = value ?? (data ? `${data[field]}${suffix || ''}` : '—');
  return (
    <div className="p-3 rounded-lg border border-[var(--shell-border)]">
      <p className="text-[10px] uppercase text-[var(--shell-text-muted)]">{title}</p>
      <p className="text-lg font-black font-mono">{display}</p>
    </div>
  );
}
