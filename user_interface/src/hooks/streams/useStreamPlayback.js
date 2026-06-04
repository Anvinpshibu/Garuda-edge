import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { streamApi, resolveHlsUrl, hlsXhrSetup } from '@/services/streams/streamApi';

export default function useStreamPlayback(cameraId, { autoStart = true } = {}) {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [state, setState] = useState('connecting');
  const [hlsUrl, setHlsUrl] = useState(null);
  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState({ fps: null, latencyMs: null });

  const teardown = useCallback(() => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
  }, []);

  const attachPlayer = useCallback((url) => {
    const video = videoRef.current;
    if (!video || !url) return;

    teardown();
    const absolute = resolveHlsUrl(url);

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
        setState('live');
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          setState('failed');
          setError(data.details || 'Playback error');
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = absolute;
      video.addEventListener('loadedmetadata', () => {
        setState('live');
        video.play().catch(() => {});
      });
    }
  }, [teardown]);

  const start = useCallback(async () => {
    if (!cameraId) return;
    setState('connecting');
    setError(null);
    try {
      const data = await streamApi.getPlayback(cameraId);
      const url = data.hls_url || data.playback?.url;
      setHlsUrl(url);
      setState(data.state || 'buffering');
      setMetrics({ fps: data.fps, latencyMs: data.latency_ms });
      attachPlayer(url);
    } catch (err) {
      setState('failed');
      setError(err.message || 'Failed to start stream');
    }
  }, [cameraId, attachPlayer]);

  useEffect(() => {
    if (autoStart && cameraId) start();
    return teardown;
  }, [cameraId, autoStart, start, teardown]);

  return {
    videoRef,
    state,
    hlsUrl,
    error,
    metrics,
    start,
    teardown,
  };
}
