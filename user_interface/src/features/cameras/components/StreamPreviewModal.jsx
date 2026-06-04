import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Video } from 'lucide-react';
import CameraHealthIndicator from './CameraHealthIndicator';

export default function StreamPreviewModal({ open, onOpenChange, camera }) {
  if (!camera) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Stream Preview — {camera.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="aspect-video rounded-xl bg-slate-900 border border-slate-700 flex flex-col items-center justify-center text-slate-400">
            <Video className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm font-semibold">Live stream preview not enabled</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md text-center">
              Stream rendering will connect via AI runtime WebRTC/HLS gateway. RTSP endpoint is registered and ready.
            </p>
            <p className="text-[10px] font-mono mt-3 text-slate-500">{camera.rtspUrl || 'No RTSP URL'}</p>
          </div>

          <CameraHealthIndicator health={camera.health} status={camera.status} />

          <div className="grid grid-cols-2 gap-3 text-xs">
            <Info label="Edge Node" value={camera.edgeNodeId} />
            <Info label="Branch" value={camera.branchId} />
            <Info label="Organization" value={camera.organizationId} />
            <Info label="Transport" value={camera.streamConfig?.transport || 'tcp'} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Info({ label, value }) {
  return (
    <div className="p-3 rounded-lg bg-[var(--shell-surface-muted)] border border-[var(--shell-border)]">
      <p className="text-[10px] uppercase tracking-wider text-[var(--shell-text-muted)] font-bold">{label}</p>
      <p className="font-mono text-[var(--shell-text)] mt-0.5 truncate">{value || '—'}</p>
    </div>
  );
}
