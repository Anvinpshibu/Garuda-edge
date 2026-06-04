import { useState } from 'react';
import { toast } from 'sonner';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { resolveSnapshotUrl } from '@/lib/edgeUrls';
import AlertSeverityBadge from './AlertSeverityBadge';
import { AlertStatusBadge } from './AlertStatusBadge';
import AlertActionPanel from './AlertActionPanel';
import AlertTimeline from './AlertTimeline';
import OperatorNotesPanel from './OperatorNotesPanel';
import IncidentCreationModal from './IncidentCreationModal';
import { alertWorkflowApi, incidentApi } from '@/services/alerts/alertWorkflowApi';
import { useAlertTimeline } from '@/hooks/alerts/useAlertTimeline';
import { formatTriggeredAt } from '@/features/alerts/constants';

export default function AlertDetailsDrawer({ alert, open, onOpenChange, onUpdated }) {
  const alertId = alert?.mediaId || alert?.id;
  const { timeline, notes, workflow, loading, refetch } = useAlertTimeline(alertId, { enabled: open && Boolean(alertId) });

  const [busy, setBusy] = useState(false);
  const [incidentOpen, setIncidentOpen] = useState(false);

  const runAction = async (fn, successMsg) => {
    if (!alertId) return;
    setBusy(true);
    try {
      await fn();
      toast.success(successMsg);
      await refetch();
      onUpdated?.();
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  const snapshotUrl = alert?.storagePath ? resolveSnapshotUrl(alert.storagePath) : null;

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange} direction="right">
        <DrawerContent className="fixed inset-y-0 right-0 left-auto mt-0 h-full w-full max-w-lg rounded-none border-l data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:max-w-lg">
          <DrawerHeader className="border-b border-[var(--shell-border)]">
            <DrawerTitle className="text-left line-clamp-2">{alert?.title || 'Alert details'}</DrawerTitle>
            <DrawerDescription className="text-left flex flex-wrap gap-2 items-center">
              <AlertSeverityBadge severity={workflow?.severity || alert?.severity} />
              <AlertStatusBadge status={workflow?.state || alert?.status} />
              <span className="text-[10px] font-mono">{alertId}</span>
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
            {snapshotUrl ? (
              <img src={snapshotUrl} alt="Alert snapshot" className="w-full rounded-xl border border-[var(--shell-border)] object-cover max-h-48" />
            ) : null}

            <section className="text-xs space-y-1 text-[var(--shell-text-muted)]">
              <Row label="Camera" value={alert?.cameraName || alert?.cameraId} />
              <Row label="Location" value={alert?.location} />
              <Row label="Triggered" value={formatTriggeredAt(alert?.triggeredAt)} />
              <Row label="Assigned" value={workflow?.assigned_to || alert?.assignedTo || '—'} />
              <Row label="Incident" value={workflow?.incident_id || alert?.incidentId || '—'} />
            </section>

            <section>
              <h4 className="text-sm font-bold mb-2">Operator Actions</h4>
              <AlertActionPanel
                alert={{ ...alert, status: workflow?.state || alert?.status, assignedTo: workflow?.assigned_to, severity: workflow?.severity || alert?.severity }}
                busy={busy}
                onAcknowledge={() => runAction(() => alertWorkflowApi.acknowledge(alertId, {}), 'Alert acknowledged')}
                onResolve={() => runAction(() => alertWorkflowApi.resolve(alertId, {}), 'Alert resolved')}
                onFalsePositive={() => runAction(() => alertWorkflowApi.falsePositive(alertId, {}), 'Marked false positive')}
                onCreateIncident={() => setIncidentOpen(true)}
                onAssign={(body) => runAction(() => alertWorkflowApi.assign(alertId, body), 'Alert updated')}
              />
            </section>

            <section>
              <h4 className="text-sm font-bold mb-2">Operator Notes</h4>
              <OperatorNotesPanel
                notes={notes}
                busy={busy}
                onAddNote={(text) => runAction(() => alertWorkflowApi.addNote(alertId, { text }), 'Note added')}
              />
            </section>

            <section>
              <h4 className="text-sm font-bold mb-2">Audit Timeline</h4>
              <AlertTimeline events={timeline} loading={loading} />
            </section>
          </div>
        </DrawerContent>
      </Drawer>

      <IncidentCreationModal
        open={incidentOpen}
        onOpenChange={setIncidentOpen}
        alert={alert}
        loading={busy}
        onSubmit={async (body) => {
          setBusy(true);
          try {
            await incidentApi.create(body);
            toast.success('Incident created');
            setIncidentOpen(false);
            await refetch();
            onUpdated?.();
          } catch (err) {
            toast.error(err.message || 'Failed to create incident');
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-2">
      <span>{label}</span>
      <span className="text-[var(--shell-text)] font-medium truncate">{value || '—'}</span>
    </div>
  );
}
