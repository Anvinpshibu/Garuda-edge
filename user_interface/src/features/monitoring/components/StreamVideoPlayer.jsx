import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { resolveHlsUrl, hlsXhrSetup } from '@/services/streams/streamApi';
import StreamLoadingState, { StreamOfflinePlaceholder } from './StreamLoadingState';
import DetectionOverlayLayer from '@/features/inference/components/DetectionOverlayLayer';
import InferenceMetricsBadge from '@/features/inference/components/InferenceMetricsBadge';

export default function StreamVideoPlayer({
  cameraId,
  hlsUrl,
  state = 'connecting',
  autoStart = true,
  showOverlays = true,
  analyticsEnabled = false,
  overlay = null,
  inferenceMetrics = null,
  onStateChange,
}) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);

  useEffect(() => {
    if (!hlsUrl || !videoRef.current) return;

    const video = videoRef.current;
    const absolute = resolveHlsUrl(hlsUrl);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30,
        xhrSetup: (xhr) => hlsXhrSetup(xhr),
      });
      hlsRef.current = hls;
      hls.loadSource(absolute);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        onStateChange?.('live');
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) onStateChange?.('failed');
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = absolute;
      video.onloadedmetadata = () => {
        onStateChange?.('live');
        video.play().catch(() => {});
      };
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [hlsUrl, onStateChange]);

  const isLive = state === 'live';
  const isConnecting = state === 'connecting' || state === 'buffering' || state === 'reconnecting';
  const isFailed = state === 'failed' || state === 'offline' || state === 'error';
  const showAiOverlay = isLive && showOverlays && analyticsEnabled;

  return (
    <div className="absolute inset-0">
      <video
        ref={videoRef}
        className={`w-full h-full object-cover ${isLive ? 'opacity-100' : 'opacity-0'}`}
        muted
        playsInline
        autoPlay={autoStart}
      />

      {isConnecting && (
        <StreamLoadingState message={state === 'reconnecting' ? 'Reconnecting stream…' : state === 'buffering' ? 'Buffering…' : 'Connecting stream…'} />
      )}

      {isFailed && !isConnecting && (
        <StreamOfflinePlaceholder state={state} message="Stream unavailable" />
      )}

      {!isLive && !isConnecting && !isFailed && (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-black flex items-center justify-center">
          <p className="text-xs text-slate-500">Awaiting stream…</p>
        </div>
      )}

      {showAiOverlay && (
        <>
          <DetectionOverlayLayer overlay={overlay} visible={showOverlays} />
          <InferenceMetricsBadge overlay={overlay} metrics={inferenceMetrics} />
        </>
      )}
    </div>
  );
}
