import { useState } from 'react';
import { Maximize2, Camera, Activity, BrainCircuit, Eye, EyeOff } from 'lucide-react';
import { STREAM_STATE_CONFIG } from '@/features/monitoring/constants';
import StreamLoadingState, { StreamOfflinePlaceholder } from './StreamLoadingState';
import StreamVideoPlayer from './StreamVideoPlayer';
import { useStreamGateway } from '@/hooks/streams/useStreamGateway';
import { useLiveOverlay } from '@/hooks/inference/useLiveOverlays';

export default function StreamCard({
  stream,
  camera,
  isFocused = false,
  onFocus,
  onFullscreen,
  onDiagnostics,
  onSnapshot,
  onPlayback,
  showOverlays: showOverlaysProp = true,
  canManage = false,
  enableStream = true,
}) {
  const cameraId = stream?.cameraId;
  const { playback, loading: streamLoading } = useStreamGateway(enableStream ? cameraId : null);
  const { overlay, metrics, inferenceActive } = useLiveOverlay(cameraId);
  const [playerState, setPlayerState] = useState(stream?.state || 'connecting');
  const [localOverlayToggle, setLocalOverlayToggle] = useState(true);

  const hlsUrl = playback?.hls_url || stream?.hlsUrl;
  const state = playerState || stream?.state || 'offline';
  const config = STREAM_STATE_CONFIG[state] || STREAM_STATE_CONFIG.offline;
  const isLive = state === 'live';
  const isConnecting = state === 'connecting' || state === 'buffering' || state === 'reconnecting' || streamLoading;
  const showPlayer = hlsUrl && !['failed', 'offline'].includes(state);
  const showOverlays = showOverlaysProp && localOverlayToggle;
  const detectionCounts = overlay?.counts || stream?.detectionCounts || {};
  const totalDetections = Object.values(detectionCounts).reduce((a, b) => a + b, 0);
  const inferenceFps = overlay?.inference_fps ?? stream?.inferenceFps;
  const inferenceLatency = overlay?.latency_ms ?? stream?.inferenceLatencyMs;

  return (
    <div
      className={[
        'relative group rounded-lg overflow-hidden border bg-slate-950 transition-all duration-200',
        isFocused ? 'border-[#FF8A00] ring-2 ring-[#FF8A00]/30' : 'border-slate-800 hover:border-slate-600',
      ].join(' ')}
    >
      <div className="aspect-video relative">
        {showPlayer ? (
          <StreamVideoPlayer
            cameraId={cameraId}
            hlsUrl={hlsUrl}
            state={state}
            showOverlays={showOverlays}
            analyticsEnabled={stream?.analyticsEnabled}
            overlay={overlay}
            inferenceMetrics={metrics}
            onStateChange={setPlayerState}
          />
        ) : isConnecting ? (
          <StreamLoadingState message={state === 'reconnecting' ? 'Reconnecting…' : 'Connecting stream…'} />
        ) : (
          <StreamOfflinePlaceholder state={state} message={stream?.message} />
        )}

        {!showPlayer && isLive && (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-black flex items-center justify-center">
            <Camera className="w-12 h-12 text-slate-700" />
          </div>
        )}

        {showOverlays && isLive && stream?.analyticsEnabled && (
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30 pointer-events-none z-[6]">
            <BrainCircuit className="w-3 h-3 inline mr-1" />
            {inferenceActive || totalDetections > 0 ? 'AI Live' : 'AI Overlay'}
          </div>
        )}

        {totalDetections > 0 && isLive && (
          <div className="absolute bottom-12 left-2 flex flex-wrap gap-1 z-[6] pointer-events-none">
            {Object.entries(detectionCounts).map(([label, count]) => (
              <span key={label} className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse">
                {label} ×{count}
              </span>
            ))}
          </div>
        )}

        <div className="absolute top-0 inset-x-0 p-2 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${config.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {config.label}
          </div>
          <div className="flex gap-1">
            {stream?.analyticsEnabled && (
              <IconBtn
                icon={localOverlayToggle ? Eye : EyeOff}
                onClick={() => setLocalOverlayToggle((v) => !v)}
                title={localOverlayToggle ? 'Hide AI overlay' : 'Show AI overlay'}
              />
            )}
            <IconBtn icon={Maximize2} onClick={() => onFullscreen?.(stream)} title="Fullscreen" />
          </div>
        </div>

        <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/80 to-transparent z-10">
          <p className="text-xs font-bold text-white truncate">{stream?.cameraName || camera?.name || 'Unknown'}</p>
          <p className="text-[10px] text-slate-400 truncate">{stream?.location || camera?.location || '—'}</p>
        </div>

        <div className="absolute top-2 left-2 group-hover:opacity-0 transition-opacity z-10">
          <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${config.badge}`}>
            <span className={`w-1 h-1 rounded-full ${config.dot}`} />
            {config.label}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-2 py-1.5 bg-slate-900 border-t border-slate-800">
        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
          {stream?.fps && <span>{stream.fps} FPS</span>}
          {inferenceFps != null && <span className="text-emerald-500">{inferenceFps.toFixed(1)} inf/s</span>}
          {(inferenceLatency ?? stream?.latencyMs) != null && (
            <span>{Math.round(inferenceLatency ?? stream?.latencyMs)}ms</span>
          )}
          {stream?.healthScore != null && (
            <span className="flex items-center gap-0.5">
              <Activity className="w-3 h-3" />{stream.healthScore}%
            </span>
          )}
          {hlsUrl && <span className="text-emerald-500">HLS</span>}
          {inferenceActive && <span className="text-purple-400">YOLO</span>}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <MiniBtn onClick={() => onFocus?.(stream)}>Focus</MiniBtn>
          <MiniBtn onClick={() => onDiagnostics?.(stream)}>Diag</MiniBtn>
          {canManage && <MiniBtn onClick={() => onSnapshot?.(stream)}>Snap</MiniBtn>}
          <MiniBtn onClick={() => onPlayback?.(stream)}>Playback</MiniBtn>
        </div>
      </div>
    </div>
  );
}

function IconBtn({ icon: Icon, onClick, title }) {
  return (
    <button type="button" onClick={onClick} title={title} className="p-1 rounded bg-black/40 text-white hover:bg-black/60 cursor-pointer">
      <Icon className="w-3.5 h-3.5" />
    </button>
  );
}

function MiniBtn({ children, onClick }) {
  return (
    <button type="button" onClick={onClick} className="px-1.5 py-0.5 text-[9px] font-semibold rounded bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 cursor-pointer">
      {children}
    </button>
  );
}
