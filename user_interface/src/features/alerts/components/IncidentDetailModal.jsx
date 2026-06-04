import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { IncidentStatusBadge } from './AlertStatusBadge';
import AlertSeverityBadge from './AlertSeverityBadge';
import IncidentNotesPanel from './IncidentNotesPanel';
import IncidentTimeline from './IncidentTimeline';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';

export default function IncidentDetailModal({
  open,
  onOpenChange,
  incident,
  onInvestigate,
  onEscalate,
  onResolve,
  onClose,
  onAddNote,
  onPlayback,
  loading,
}) {
  if (!incident) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            {incident.title}
            <IncidentStatusBadge status={incident.status} />
            <AlertSeverityBadge severity={incident.severity} />
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-[var(--shell-text-muted)]">{incident.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <IncidentTimeline timeline={incident.timeline} />
          <IncidentNotesPanel notes={incident.notes} onAddNote={(body) => onAddNote?.(incident, body)} />
        </div>

        <div className="text-xs text-[var(--shell-text-muted)]">
          <p>Alerts linked: {incident.alertIds?.length || 0} · Detections: {incident.detectionIds?.length || 0}</p>
          <p className="mt-1">Assignment placeholder: {incident.assignedTo || 'Unassigned'}</p>
        </div>

        <DialogFooter className="flex-wrap gap-2">
          <button type="button" onClick={() => onPlayback?.(incident)} className="px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">Playback</button>
          <PermissionGate permission={PERMISSIONS.ALERT_MANAGE}>
            <button type="button" onClick={() => onInvestigate?.(incident)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">Investigate</button>
            <button type="button" onClick={() => onEscalate?.(incident)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg bg-orange-500 text-white cursor-pointer">Escalate</button>
            <button type="button" onClick={() => onResolve?.(incident)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white cursor-pointer">Resolve</button>
            <button type="button" onClick={() => onClose?.(incident)} disabled={loading} className="px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer">Close</button>
          </PermissionGate>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
