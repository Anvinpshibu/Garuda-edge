import { useCallback, useEffect, useMemo, useState } from 'react';
import { useCameras } from '@/hooks/cameras/useCameras';
import { useAlerts } from '@/hooks/useAlerts';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { pipelineApi } from '@/services/pipeline/pipelineApi';
import { mapWatchAlertItem } from '@/services/watch/watchMappers';
import useMonitoringStore from '@/store/useMonitoringStore';
import { getMaxCameras } from '@/features/monitoring/constants';

function mapPipelineSession(session) {
  if (!session) return null;
  const metrics = session.metrics || {};
  return {
    state: session.state || 'offline',
    grabberState: session.grabber_state,
    reconnectCount: session.reconnect_count || 0,
    captureFps: metrics.capture_fps,
    inferenceFps: metrics.inference_fps,
    latencyMs: metrics.latency_ms,
    health: metrics.health,
    totalDetections: metrics.total_detections,
    lastFrameAt: session.last_frame_at,
    lastInferenceAt: session.last_inference_at,
    lastError: session.last_error,
  };
}

function buildDetectionOverlay(detections = []) {
  const latest = detections[0];
  const payload = latest?.payload || latest?.metadata || {};
  const boxes = payload.boxes || payload.detections || [];
  if (!boxes.length) return null;

  const counts = boxes.reduce((acc, box) => {
    const label = box.label || box.class || 'object';
    acc[label] = (acc[label] || 0) + 1;
    return acc;
  }, {});

  return {
    overlay: {
      boxes: boxes.map((b) => ({
        label: b.label || b.class || 'object',
        confidence: b.confidence ?? b.score ?? 0,
        x: b.x ?? b.x1 ?? 0,
        y: b.y ?? b.y1 ?? 0,
        width: b.width ?? (b.x2 != null && b.x1 != null ? b.x2 - b.x1 : 40),
        height: b.height ?? (b.y2 != null && b.y1 != null ? b.y2 - b.y1 : 40),
      })),
      frame_width: payload.frame_width || 1280,
      frame_height: payload.frame_height || 720,
      counts,
      inference_fps: payload.inference_fps,
      latency_ms: payload.latency_ms,
    },
    timestamp: latest?.recordedAt || latest?.triggeredAt,
  };
}

function cameraToStream(camera, pipelineSession, alertSummary) {
  const pipeline = mapPipelineSession(pipelineSession) || camera.pipeline || {};
  const streamState =
    pipeline.state === 'live'
      ? 'live'
      : pipeline.state === 'reconnecting'
        ? 'reconnecting'
        : pipeline.state === 'connecting'
          ? 'connecting'
          : pipeline.state === 'failed'
            ? 'failed'
            : camera.status === 'online'
              ? 'buffering'
              : 'offline';

  return {
    cameraId: camera.id,
    cameraName: camera.name,
    location: camera.location,
    zone: camera.zone || 'default',
    state: streamState,
    fps: pipeline.captureFps || camera.health?.fps,
    inferenceFps: pipeline.inferenceFps,
    latencyMs: pipeline.latencyMs || camera.health?.latencyMs,
    healthScore: camera.health?.score,
    health: pipeline.health || camera.health?.message,
    reconnectCount: pipeline.reconnectCount || 0,
    analyticsEnabled: true,
    detectionCounts: alertSummary?.counts || {},
    activeAlerts: alertSummary?.active || 0,
    latestAlert: alertSummary?.latest || null,
    latestDetections: camera.latestDetections || [],
    pipeline,
  };
}

export function useCameraWall(filters = {}) {
  const [pipelineSessions, setPipelineSessions] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const layoutMode = useMonitoringStore((s) => s.layoutMode);
  const customLayout = useMonitoringStore((s) => s.customLayout);
  const slotCameraIds = useMonitoringStore((s) => s.slotCameraIds);
  const setMonitoringStreams = useMonitoringStore((s) => s.setMonitoringState);
  const initSlotsFromStreams = useMonitoringStore((s) => s.initSlotsFromStreams);
  const updateOverlay = useMonitoringStore((s) => s.updateOverlay);

  const cameraFilters = useMemo(
    () => ({
      search: filters.search,
      status: filters.status,
      organization_id: filters.organizationId,
      branch_id: filters.branchId,
      edge_node_id: filters.edgeNodeId,
    }),
    [filters.search, filters.status, filters.organizationId, filters.branchId, filters.edgeNodeId]
  );

  const { cameras, loading: camerasLoading, error: camerasError, refetch: refetchCameras } = useCameras(cameraFilters);
  const alertsWatch = useAlerts({ initialParams: { limit: 50, page: 1 } });

  const refreshPipeline = useCallback(async () => {
    try {
      const status = await pipelineApi.getStatus();
      const map = {};
      for (const session of status?.sessions || []) {
        map[session.camera_id] = session;
      }
      setPipelineSessions(map);
    } catch {
      setPipelineSessions({});
    }
  }, []);

  const refreshAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setRefreshing(true);
    try {
      await Promise.all([refetchCameras(), alertsWatch.refetch({ silent: true }), refreshPipeline()]);
    } finally {
      if (!silent) setRefreshing(false);
    }
  }, [refetchCameras, alertsWatch, refreshPipeline]);

  const camerasRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.monitoring,
    refreshKey: 'camera-wall-cameras',
    onRefresh: () => refreshAll({ silent: true }),
  });

  const alertsRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.alerts,
    refreshKey: 'camera-wall-alerts',
    onRefresh: ({ silent }) => alertsWatch.refetch({ silent }),
  });

  useEffect(() => {
    refreshPipeline();
  }, [refreshPipeline]);

  const alertsByCamera = useMemo(() => {
    const map = {};
    for (const item of Array.isArray(alertsWatch.items) ? alertsWatch.items : []) {
      const alert = mapWatchAlertItem(item);
      const cameraId = alert.cameraId;
      if (!cameraId) continue;
      if (!map[cameraId]) {
        map[cameraId] = { active: 0, counts: {}, latest: null };
      }
      if (['active', 'acknowledged', 'escalating'].includes(alert.status)) {
        map[cameraId].active += 1;
        const sev = alert.severity || 'medium';
        map[cameraId].counts[sev] = (map[cameraId].counts[sev] || 0) + 1;
      }
      if (!map[cameraId].latest) map[cameraId].latest = alert;
    }
    return map;
  }, [alertsWatch.items]);

  const groups = useMemo(() => {
    const zones = new Map();
    for (const camera of cameras) {
      const zone = camera.zone || 'default';
      if (!zones.has(zone)) zones.set(zone, []);
      zones.get(zone).push(camera.id);
    }
    return [...zones.entries()].map(([id, cameraIds]) => ({ id, name: id, cameraIds }));
  }, [cameras]);

  const filteredCameras = useMemo(() => {
    const cameraList = Array.isArray(cameras) ? cameras : [];
    let list = cameraList.filter((c) => c.enabled !== false);
    if (filters.groupId) {
      list = list.filter((c) => (c.zone || 'default') === filters.groupId);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.location?.toLowerCase().includes(q) ||
          c.id?.toLowerCase().includes(q)
      );
    }
    if (filters.status) {
      list = list.filter((c) => c.status === filters.status);
    }
    return list;
  }, [cameras, filters.groupId, filters.search, filters.status]);

  const streams = useMemo(
    () =>
      filteredCameras.map((camera) =>
        cameraToStream(camera, pipelineSessions[camera.id], alertsByCamera[camera.id])
      ),
    [filteredCameras, pipelineSessions, alertsByCamera]
  );

  useEffect(() => {
    setMonitoringStreams({ streams });
    if (!slotCameraIds.length) {
      initSlotsFromStreams(streams, layoutMode, customLayout);
    }
  }, [streams, layoutMode, customLayout, slotCameraIds.length, setMonitoringStreams, initSlotsFromStreams]);

  useEffect(() => {
    for (const stream of streams) {
      const overlayPayload = buildDetectionOverlay(stream.latestDetections);
      if (overlayPayload) {
        updateOverlay(stream.cameraId, overlayPayload);
      }
    }
  }, [streams, updateOverlay]);

  const maxSlots = getMaxCameras(layoutMode, customLayout);
  const visibleStreams = useMemo(() => {
    const ids = slotCameraIds.length
      ? slotCameraIds.slice(0, maxSlots)
      : streams.slice(0, maxSlots).map((s) => s.cameraId);
    const map = Object.fromEntries(streams.map((s) => [s.cameraId, s]));
    return ids.map((id) => map[id]).filter(Boolean);
  }, [slotCameraIds, streams, maxSlots]);

  const streamStats = useMemo(() => {
    const stats = { live: 0, offline: 0, error: 0, reconnecting: 0, total: streams.length };
    for (const s of streams) {
      if (s.state === 'live') stats.live += 1;
      else if (s.state === 'reconnecting' || s.state === 'connecting') stats.reconnecting += 1;
      else if (s.state === 'failed' || s.state === 'error') stats.error += 1;
      else stats.offline += 1;
    }
    return stats;
  }, [streams]);

  const lastSync = Math.max(camerasRefresh.lastRefreshedAt || 0, alertsRefresh.lastRefreshedAt || 0) || null;

  return {
    cameras: filteredCameras,
    streams,
    visibleStreams,
    groups,
    alertsByCamera,
    streamStats,
    loading: camerasLoading && !streams.length,
    error: camerasError,
    refreshing,
    lastSync,
    isSyncing: camerasRefresh.isRefreshing || alertsRefresh.isRefreshing || refreshing,
    isPaused: camerasRefresh.isPaused && alertsRefresh.isPaused,
    refreshAll,
  };
}

export default useCameraWall;
