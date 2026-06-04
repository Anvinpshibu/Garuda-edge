import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { PageHeader, PageLoadingState, PageErrorState, DashboardPanel } from '@/components/layout';
import { useCameraWall } from '@/hooks/monitoring/useCameraWall';
import useMonitoringStore from '@/store/useMonitoringStore';
import { REFRESH_INTERVALS } from '@/hooks/realtime';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';
import GridLayoutSwitcher from './GridLayoutSwitcher';
import CameraFilterBar from './CameraFilterBar';
import CameraGrid from './CameraGrid';
import DemoCameraPlaceholders from './DemoCameraPlaceholders';
import FullscreenStreamModal from './FullscreenStreamModal';
import AlertDetailsDrawer from '@/features/alerts/components/AlertDetailsDrawer';
import AlertFeedItem from '@/features/alerts/components/AlertFeedItem';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';

export default function LiveCameraWall() {
  const filters = useMonitoringStore((s) => s.filters);
  const sidebarOpen = useMonitoringStore((s) => s.sidebarOpen);
  const setFullscreenCameraId = useMonitoringStore((s) => s.setFullscreenCameraId);
  const fullscreenCameraId = useMonitoringStore((s) => s.fullscreenCameraId);

  const {
    streams,
    groups,
    alertsByCamera,
    streamStats,
    loading,
    error,
    refreshing,
    lastSync,
    isSyncing,
    isPaused,
    refreshAll,
  } = useCameraWall(filters);

  const [investigation, setInvestigation] = useState(null);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [alertDrawerOpen, setAlertDrawerOpen] = useState(false);

  const fullscreenStream = useMemo(
    () => streams.find((s) => s.cameraId === fullscreenCameraId) || null,
    [streams, fullscreenCameraId]
  );

  const cameraAlerts = useMemo(() => {
    if (!investigation?.cameraId) return [];
    const summary = alertsByCamera[investigation.cameraId];
    return summary?.latest ? [summary.latest] : [];
  }, [investigation, alertsByCamera]);

  if (loading && !streams.length) {
    return <PageLoadingState message="Loading camera wall…" />;
  }

  const showDemoPlaceholders = !loading && streams.length === 0;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Live Camera Wall"
        description="SOC multi-camera HLS monitoring — auto-refresh metrics every 10s, alert overlays every 5s."
        actions={
          <>
            <AutoRefreshIndicator
              lastRefreshedAt={lastSync}
              isPaused={isPaused}
              isRefreshing={isSyncing}
              intervalMs={REFRESH_INTERVALS.monitoring}
            />
            <GridLayoutSwitcher />
            <button
              type="button"
              onClick={() => refreshAll()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-900 text-slate-200 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing || isSyncing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </>
        }
      />

      {error && showDemoPlaceholders && (
        <p className="text-xs text-amber-200 bg-amber-950/40 border border-amber-800/50 rounded-lg px-3 py-2">
          Camera API unavailable — {error}
        </p>
      )}

      <CameraFilterBar
        groups={groups}
        streamStats={streamStats}
        onRefresh={() => refreshAll()}
        refreshing={refreshing || isSyncing}
      />

      <div className={`grid grid-cols-1 gap-4 ${sidebarOpen ? 'xl:grid-cols-[1fr_320px]' : ''}`}>
        <DashboardPanel
          title="Live Streams"
          description={`${streams.length} cameras · ${streamStats.live || 0} live`}
          className="bg-slate-950 border-slate-800"
        >
          {showDemoPlaceholders ? (
            <DemoCameraPlaceholders />
          ) : streams.length === 0 ? (
            <p className="text-center py-16 text-slate-500 text-sm">
              No camera streams connected
            </p>
          ) : (
            <CameraGrid
              streams={streams}
              alertsByCamera={alertsByCamera}
              onFullscreen={(stream) => setFullscreenCameraId(stream.cameraId)}
              onInvestigate={(stream) => setInvestigation(stream)}
            />
          )}
        </DashboardPanel>

        {sidebarOpen && (
          <DashboardPanel title="Live Alerts" description="Per-camera alert overlay source" className="bg-slate-950 border-slate-800">
            <div className="space-y-2 max-h-[720px] overflow-y-auto custom-scrollbar">
              {streams
                .filter((s) => (alertsByCamera[s.cameraId]?.active || 0) > 0)
                .map((stream) => {
                  const alert = alertsByCamera[stream.cameraId]?.latest;
                  if (!alert) return null;
                  return (
                    <AlertFeedItem
                      key={alert.id}
                      alert={alert}
                      onClick={() => {
                        setSelectedAlert(alert);
                        setAlertDrawerOpen(true);
                      }}
                    />
                  );
                })}
              {streams.every((s) => !(alertsByCamera[s.cameraId]?.active > 0)) && (
                <p className="text-center py-10 text-slate-500 text-xs">No active alerts on visible cameras</p>
              )}
            </div>
          </DashboardPanel>
        )}
      </div>

      <FullscreenStreamModal
        open={Boolean(fullscreenStream)}
        stream={fullscreenStream}
        alertSummary={fullscreenStream ? alertsByCamera[fullscreenStream.cameraId] : null}
        onClose={() => setFullscreenCameraId(null)}
        onInvestigate={(stream) => {
          setFullscreenCameraId(null);
          setInvestigation(stream);
        }}
      />

      <CameraInvestigationDrawer
        stream={investigation}
        alerts={cameraAlerts}
        open={Boolean(investigation)}
        onOpenChange={(open) => !open && setInvestigation(null)}
        onOpenAlert={(alert) => {
          setSelectedAlert(alert);
          setAlertDrawerOpen(true);
        }}
      />

      <AlertDetailsDrawer
        alert={selectedAlert}
        open={alertDrawerOpen && Boolean(selectedAlert)}
        onOpenChange={setAlertDrawerOpen}
        onUpdated={refreshAll}
      />
    </div>
  );
}

function CameraInvestigationDrawer({ stream, alerts, open, onOpenChange, onOpenAlert }) {
  if (!stream) return null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right">
      <DrawerContent className="fixed inset-y-0 right-0 left-auto mt-0 h-full w-full max-w-md rounded-none border-l border-slate-800 bg-slate-950">
        <DrawerHeader className="border-b border-slate-800">
          <DrawerTitle className="text-left text-white">{stream.cameraName}</DrawerTitle>
          <DrawerDescription className="text-left text-slate-400">
            {stream.location || stream.zone} · {stream.cameraId}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar text-sm">
          <Section title="Stream Health">
            <InfoRow label="State" value={stream.state} />
            <InfoRow label="Capture FPS" value={stream.fps != null ? Number(stream.fps).toFixed(1) : '—'} />
            <InfoRow label="Inference FPS" value={stream.inferenceFps != null ? Number(stream.inferenceFps).toFixed(1) : '—'} />
            <InfoRow label="Latency" value={stream.latencyMs != null ? `${Math.round(stream.latencyMs)} ms` : '—'} />
            <InfoRow label="Reconnects" value={stream.reconnectCount || 0} />
            <InfoRow label="Health" value={stream.health || '—'} />
          </Section>

          <Section title="Recent Alerts">
            {alerts.length ? (
              alerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => onOpenAlert?.(alert)}
                  className="w-full text-left mb-2 cursor-pointer"
                >
                  <AlertFeedItem alert={alert} />
                </button>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic">No recent alerts for this camera.</p>
            )}
          </Section>

          <Section title="Pipeline">
            <InfoRow label="Grabber" value={stream.pipeline?.grabberState || '—'} />
            <InfoRow label="Detections" value={stream.pipeline?.totalDetections ?? '—'} />
            <InfoRow label="Last frame" value={stream.pipeline?.lastFrameAt || '—'} />
          </Section>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">{title}</h4>
      <div className="space-y-1">{children}</div>
    </section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between gap-3 text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-200 font-medium truncate">{String(value)}</span>
    </div>
  );
}
