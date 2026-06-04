import { useState } from 'react';
import { Maximize2, Eye, EyeOff } from 'lucide-react';
import StreamVideoPlayer from './StreamVideoPlayer';
import CameraOverlayHUD from './CameraOverlayHUD';
import StreamLoadingState, { StreamOfflinePlaceholder } from './StreamLoadingState';
import { useStreamGateway } from '@/hooks/streams/useStreamGateway';
import { useLiveOverlay } from '@/hooks/inference/useLiveOverlays';
import { resolveSnapshotUrl } from '@/lib/edgeUrls';

export default function StreamPlayerCard({
  stream,
  alertSummary,
  onFullscreen,
  onInvestigate,
  enableStream = true,
  showOverlays = true,
}) {
  const cameraId = stream?.cameraId;
  const { playback, loading: streamLoading } = useStreamGateway(enableStream ? cameraId : null);
  const { overlay } = useLiveOverlay(cameraId);
  const [playerState, setPlayerState] = useState(stream?.state || 'connecting');
  const [overlayVisible, setOverlayVisible] = useState(true);

  const hlsUrl = playback?.hls_url || stream?.hlsUrl;
  const state = playerState || playback?.state || stream?.state || 'offline';
  const isConnecting = ['connecting', 'buffering', 'reconnecting'].includes(state) || streamLoading;
  const showPlayer = hlsUrl && !['failed', 'offline'].includes(state);
  const detectionCounts = overlay?.overlay?.counts || stream?.detectionCounts || {};
  const latestDetection = stream?.latestDetections?.[0];
  const snapshotPath = latestDetection?.storagePath || latestDetection?.payload?.snapshot_path;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onInvestigate?.(stream, alertSummary)}
      onKeyDown={(e) => e.key === 'Enter' && onInvestigate?.(stream, alertSummary)}
      className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-950 hover:border-slate-600 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF8A00]/40"
    >
      <div className="aspect-video relative bg-black">
        {showPlayer ? (
          <StreamVideoPlayer
            cameraId={cameraId}
            hlsUrl={hlsUrl}
            state={state}
            showOverlays={showOverlays && overlayVisible}
            analyticsEnabled={stream?.analyticsEnabled}
            overlay={overlay?.overlay}
            onStateChange={setPlayerState}
          />
        ) : isConnecting ? (
          <StreamLoadingState message={state === 'reconnecting' ? 'Reconnecting stream…' : 'Starting HLS stream…'} />
        ) : (
          <StreamOfflinePlaceholder
            state={state}
            message={playback?.playback?.message || stream?.pipeline?.lastError || 'Stream unavailable'}
          />
        )}

        {!showPlayer && snapshotPath && (
          <img
            src={resolveSnapshotUrl(snapshotPath)}
            alt="Last detection"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
        )}

        <CameraOverlayHUD
          stream={stream}
          playerState={state}
          alertCount={alertSummary?.active || stream?.activeAlerts || 0}
          latestAlert={alertSummary?.latest || stream?.latestAlert}
          detectionCounts={detectionCounts}
          showDetections={showOverlays && overlayVisible}
        />

        <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {stream?.analyticsEnabled && (
            <IconBtn
              icon={overlayVisible ? Eye : EyeOff}
              title={overlayVisible ? 'Hide overlays' : 'Show overlays'}
              onClick={(e) => {
                e.stopPropagation();
                setOverlayVisible((v) => !v);
              }}
            />
          )}
          <IconBtn
            icon={Maximize2}
            title="Fullscreen"
            onClick={(e) => {
              e.stopPropagation();
              onFullscreen?.(stream);
            }}
          />
        </div>
      </div>
    </div>
  );
}

function IconBtn({ icon: Icon, title, onClick }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="p-1.5 rounded-lg bg-black/50 text-white hover:bg-black/70 cursor-pointer"
    >
      <Icon className="w-3.5 h-3.5" />
    </button>
  );
}
