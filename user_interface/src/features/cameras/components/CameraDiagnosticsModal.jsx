import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PageLoadingState } from '@/components/layout';
import { pipelineApi } from '@/services/pipeline/pipelineApi';
import { normalizeCamera } from '@/services/cameras/cameraApi';
import PipelineMetricsPanel from './PipelineMetricsPanel';
import CameraStatusBadge, { CameraHealthBadge } from './CameraStatusBadge';

export default function CameraDiagnosticsModal({ open, onOpenChange, camera }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open || !camera?.id) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await pipelineApi.getDiagnostics(camera.id);
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load diagnostics');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [open, camera?.id]);

  const diag = data?.diagnostics || camera?.pipeline;
  const cam = data?.camera ? normalizeCamera(data.camera) : camera;
  const detections = data?.latest_detections || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            Diagnostics — {cam?.name || camera?.id}
            <CameraStatusBadge status={cam?.status} pipeline={diag} />
            <CameraHealthBadge pipeline={diag} health={cam?.health} />
          </DialogTitle>
        </DialogHeader>

        {loading ? <PageLoadingState message="Loading pipeline diagnostics…" /> : null}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}

        {!loading && !error ? (
          <div className="space-y-4">
            <PipelineMetricsPanel pipeline={diag?.metrics ? { ...diag.metrics, state: diag.state, grabber_state: diag.grabber_state, reconnect_count: diag.reconnect_count } : cam?.pipeline} />

            <section className="rounded-xl border border-[var(--shell-border)] p-4 space-y-2 text-xs font-mono">
              <Row label="Camera ID" value={cam?.id} />
              <Row label="RTSP" value={cam?.rtspUrl ? `${cam.rtspUrl.slice(0, 48)}…` : '—'} />
              <Row label="Pipeline State" value={diag?.state || cam?.pipeline?.state || 'offline'} />
              <Row label="Grabber" value={diag?.grabber_state || '—'} />
              <Row label="Reconnect Count" value={diag?.reconnect_count ?? cam?.pipeline?.reconnect_count ?? 0} />
            </section>

            <section>
              <h4 className="text-sm font-bold mb-2">Latest Detections</h4>
              {detections.length === 0 ? (
                <p className="text-xs text-[var(--shell-text-muted)]">No recent detections for this camera.</p>
              ) : (
                <ul className="space-y-2">
                  {detections.map((d) => (
                    <li key={d.log_id || d.id} className="text-xs border border-[var(--shell-border)] rounded-lg p-2">
                      <span className="font-semibold">{d.message || d.feature_key}</span>
                      <span className="text-[var(--shell-text-muted)] ml-2">{d.recorded_at}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[var(--shell-text-muted)]">{label}</span>
      <span className="text-right truncate">{value ?? '—'}</span>
    </div>
  );
}
