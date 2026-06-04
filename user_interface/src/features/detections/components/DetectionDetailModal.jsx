import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { MapPin, Clock, Link2, Film, Download, Scan } from 'lucide-react';
import { TYPE_LABELS, formatConfidence, formatDetectedAt } from '@/features/detections/constants';
import DetectionStatusBadge from './DetectionStatusBadge';
import DetectionSeverityBadge from './DetectionSeverityBadge';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';

export default function DetectionDetailModal({
  open,
  onOpenChange,
  detection,
  onResolve,
  onEscalate,
  onTrack,
  onSnapshot,
  onPlayback,
  loading,
}) {
  if (!detection) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            {TYPE_LABELS[detection.type] || detection.type}
            <DetectionSeverityBadge severity={detection.severity} />
            <DetectionStatusBadge status={detection.status} />
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="aspect-video rounded-xl bg-slate-950 border border-slate-800 relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center text-slate-600">
              <Scan className="w-10 h-10" />
            </div>
            {(detection.boundingBoxes || []).map((box, i) => (
              <div
                key={i}
                className="absolute border-2 border-emerald-400/70"
                style={{
                  left: `${(box.x / 640) * 100}%`,
                  top: `${(box.y / 480) * 100}%`,
                  width: `${(box.width / 640) * 100}%`,
                  height: `${(box.height / 480) * 100}%`,
                }}
              />
            ))}
            <p className="absolute bottom-2 left-2 text-[10px] text-slate-500">Overlay placeholder — YOLO integration ready</p>
          </div>

          <dl className="space-y-3 text-sm">
            <Row icon={MapPin} label="Camera" value={`${detection.cameraName} (${detection.cameraId?.slice(-8)})`} />
            <Row icon={Clock} label="Detected" value={formatDetectedAt(detection.detectedAt)} />
            <Row label="Confidence" value={formatConfidence(detection.confidence)} />
            <Row label="Pipeline" value={detection.pipelineId || '—'} mono />
            <Row label="Tracking ID" value={detection.trackingId || '—'} mono />
            <Row icon={Link2} label="Incident" value={detection.incidentId || 'Not linked'} mono />
          </dl>
        </div>

        {(detection.timeline || []).length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-2">Lifecycle Timeline</p>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {detection.timeline.map((t, i) => (
                <p key={i} className="text-xs font-mono text-[var(--shell-text-muted)]">
                  [{new Date(t.at).toLocaleTimeString()}] {t.state}: {t.message}
                </p>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="flex-wrap gap-2">
          <button type="button" onClick={() => onPlayback?.(detection)} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">
            <Film className="w-3.5 h-3.5" /> Playback
          </button>
          <button type="button" disabled className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border opacity-50 cursor-not-allowed" title="Export placeholder">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <PermissionGate permission={PERMISSIONS.DETECTION_MANAGE}>
            <button type="button" onClick={() => onSnapshot?.(detection)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">Snapshot</button>
            <button type="button" onClick={() => onTrack?.(detection)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">Track</button>
            <button type="button" onClick={() => onEscalate?.(detection)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-white cursor-pointer">Escalate</button>
            <button type="button" onClick={() => onResolve?.(detection)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white cursor-pointer">Resolve</button>
          </PermissionGate>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ icon: Icon, label, value, mono }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wider text-[var(--shell-text-muted)] font-bold flex items-center gap-1">
        {Icon && <Icon className="w-3 h-3" />}{label}
      </dt>
      <dd className={`mt-0.5 text-[var(--shell-text)] ${mono ? 'font-mono text-xs' : ''}`}>{value}</dd>
    </div>
  );
}
