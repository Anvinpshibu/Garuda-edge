import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { MapPin, Clock, Film, Download } from 'lucide-react';
import { formatTriggeredAt } from '@/features/alerts/constants';
import AlertSeverityBadge from './AlertSeverityBadge';
import { AlertStatusBadge } from './AlertStatusBadge';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';

export default function AlertDetailModal({
  open,
  onOpenChange,
  alert,
  onAcknowledge,
  onResolve,
  onEscalate,
  onSuppress,
  onPlayback,
  loading,
}) {
  if (!alert) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            {alert.title}
            <AlertSeverityBadge severity={alert.severity} />
            <AlertStatusBadge status={alert.status} />
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-[var(--shell-text-muted)]">{alert.message}</p>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <Row icon={MapPin} label="Camera" value={alert.cameraName} />
          <Row icon={Clock} label="Triggered" value={formatTriggeredAt(alert.triggeredAt)} />
          <Row label="Detection" value={alert.detectionId || '—'} mono />
          <Row label="Incident" value={alert.incidentId || 'Not linked'} mono />
        </dl>

        {alert.timeline?.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase text-[var(--shell-text-muted)] mb-2">Timeline</p>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {alert.timeline.map((t, i) => (
                <p key={i} className="text-xs font-mono text-[var(--shell-text-muted)]">
                  [{new Date(t.at).toLocaleString()}] {t.state}: {t.message}
                </p>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="flex-wrap gap-2">
          <button type="button" onClick={() => onPlayback?.(alert)} className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">
            <Film className="w-3.5 h-3.5" /> Playback
          </button>
          <button type="button" disabled className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border opacity-50 cursor-not-allowed">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <PermissionGate permission={PERMISSIONS.ALERT_ACKNOWLEDGE}>
            {alert.status === 'active' && (
              <button type="button" onClick={() => onAcknowledge?.(alert)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white cursor-pointer">Acknowledge</button>
            )}
          </PermissionGate>
          <PermissionGate permission={PERMISSIONS.ALERT_MANAGE}>
            <button type="button" onClick={() => onEscalate?.(alert)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-white cursor-pointer">Escalate</button>
            <button type="button" onClick={() => onResolve?.(alert)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white cursor-pointer">Resolve</button>
            <button type="button" onClick={() => onSuppress?.(alert)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">Suppress</button>
          </PermissionGate>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ icon: Icon, label, value, mono }) {
  return (
    <div>
      <dt className="text-[10px] uppercase text-[var(--shell-text-muted)] font-bold flex items-center gap-1">{Icon && <Icon className="w-3 h-3" />}{label}</dt>
      <dd className={`mt-0.5 ${mono ? 'font-mono text-xs' : ''}`}>{value || '—'}</dd>
    </div>
  );
}
