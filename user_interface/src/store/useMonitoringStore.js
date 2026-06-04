import { create } from 'zustand';
import { monitoringWsClient } from '@/services/monitoring/wsClient';
import { WS_EVENTS, LAYOUT_MODES } from '@/features/monitoring/constants';

const MAX_EVENTS = 100;
const MAX_INCIDENTS = 20;

const useMonitoringStore = create((set, get) => ({
  // Layout
  layoutMode: '2x2',
  customLayout: { rows: 2, cols: 3 },
  focusCameraId: null,
  fullscreenCameraId: null,
  selectedGroupId: null,
  slotCameraIds: [],

  // Data
  streams: [],
  streamStats: {},
  runtime: null,
  groups: [],
  events: [],
  incidents: [],
  overlayByCamera: {},
  inferenceMetricsByCamera: {},
  inferenceActiveByCamera: {},

  // UI
  sidebarOpen: true,
  eventFeedOpen: true,
  filters: { search: '', status: '', groupId: '' },

  // Session
  sessionId: null,

  setLayoutMode: (layoutMode) => set({ layoutMode }),
  setCustomLayout: (customLayout) => set({ customLayout }),
  setFocusCameraId: (focusCameraId) => set({ focusCameraId, fullscreenCameraId: null }),
  setFullscreenCameraId: (fullscreenCameraId) => set({ fullscreenCameraId, focusCameraId: fullscreenCameraId }),
  clearFocus: () => set({ focusCameraId: null, fullscreenCameraId: null }),
  setSelectedGroupId: (selectedGroupId) => set({ selectedGroupId }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setEventFeedOpen: (eventFeedOpen) => set({ eventFeedOpen }),
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters } }),
  setSessionId: (sessionId) => set({ sessionId }),

  setMonitoringState: (state) =>
    set({
      streams: state.streams || [],
      streamStats: state.streamStats || {},
      runtime: state.runtime || null,
      groups: state.groups || [],
      events: (state.recentEvents || []).slice(0, MAX_EVENTS),
    }),

  setSlotCameraIds: (slotCameraIds) => set({ slotCameraIds }),

  assignCameraToSlot: (slotIndex, cameraId) => {
    const slots = [...get().slotCameraIds];
    slots[slotIndex] = cameraId;
    set({ slotCameraIds: slots });
  },

  swapCamera: (cameraId) => {
    const { focusCameraId, slotCameraIds } = get();
    if (!focusCameraId) {
      set({ focusCameraId: cameraId });
      return;
    }
    const idx = slotCameraIds.indexOf(focusCameraId);
    if (idx >= 0) {
      const next = [...slotCameraIds];
      next[idx] = cameraId;
      set({ slotCameraIds: next, focusCameraId: cameraId });
    } else {
      set({ focusCameraId: cameraId });
    }
  },

  updateStream: (cameraId, patch) => {
    set({
      streams: get().streams.map((s) =>
        s.cameraId === cameraId ? { ...s, ...patch } : s
      ),
    });
  },

  updateOverlay: (cameraId, framePayload) => {
    set({
      overlayByCamera: {
        ...get().overlayByCamera,
        [cameraId]: framePayload,
      },
      inferenceActiveByCamera: {
        ...get().inferenceActiveByCamera,
        [cameraId]: true,
      },
    });
  },

  updateInferenceMetrics: (cameraId, metricsPayload) => {
    set({
      inferenceMetricsByCamera: {
        ...get().inferenceMetricsByCamera,
        [cameraId]: metricsPayload,
      },
    });
  },

  setOverlayVisible: (cameraId, visible) => {
    set({
      streams: get().streams.map((s) =>
        s.cameraId === cameraId ? { ...s, overlayVisible: visible } : s
      ),
    });
  },

  pushEvent: (event) => {
    const events = [{ ...event, id: `${event.type}-${Date.now()}` }, ...get().events].slice(0, MAX_EVENTS);
    set({ events });

    if (event.type === WS_EVENTS.ALERT_NEW) {
      const incidents = [{ ...event.payload, id: event.payload.alert_id, receivedAt: event.timestamp }, ...get().incidents].slice(0, MAX_INCIDENTS);
      set({ incidents });
    }
  },

  dismissIncident: (id) => set({ incidents: get().incidents.filter((i) => i.id !== id) }),

  initSlotsFromStreams: (streams, layoutMode, customLayout) => {
    const max = layoutMode === 'custom'
      ? (customLayout?.rows || 2) * (customLayout?.cols || 2)
      : LAYOUT_MODES[layoutMode]?.maxCameras || 4;
    const ids = streams.slice(0, max).map((s) => s.cameraId);
    set({ slotCameraIds: ids });
  },
}));

let wsUnsub = null;

export function initMonitoringRealtime() {
  if (wsUnsub) return wsUnsub;

  wsUnsub = monitoringWsClient.subscribe((msg) => {
    const store = useMonitoringStore.getState();

    switch (msg.type) {
      case WS_EVENTS.CAMERA_STATUS:
        store.updateStream(msg.payload.camera_id, {
          state: msg.payload.status === 'online' ? 'live' : msg.payload.status,
          healthScore: msg.payload.health?.score,
          latencyMs: msg.payload.health?.latency_ms,
          message: msg.payload.health?.message,
        });
        store.pushEvent(msg);
        break;
      case WS_EVENTS.STREAM_HEALTH:
        store.updateStream(msg.payload.camera_id, {
          state: msg.payload.state,
          healthScore: msg.payload.health_score,
          latencyMs: msg.payload.latency_ms,
          fps: msg.payload.fps,
          hlsUrl: msg.payload.hls_url,
          message: msg.payload.message,
        });
        store.pushEvent(msg);
        break;
      case 'stream.status':
      case 'stream.live':
      case 'stream.buffering':
      case 'stream.failed':
      case 'stream.reconnecting':
      case 'stream.metrics':
        if (msg.payload?.camera_id) {
          store.updateStream(msg.payload.camera_id, {
            state: msg.payload.state || (msg.type === 'stream.live' ? 'live' : undefined),
            healthScore: msg.payload.health_score,
            latencyMs: msg.payload.latency_ms,
            fps: msg.payload.fps,
            hlsUrl: msg.payload.hls_url,
            message: msg.payload.message,
          });
        }
        store.pushEvent(msg);
        break;
      case WS_EVENTS.ALERT_NEW:
      case WS_EVENTS.DETECTION_NEW:
        store.pushEvent(msg);
        break;
      case WS_EVENTS.DETECTION_FRAME:
        if (msg.payload?.camera_id) {
          store.updateOverlay(msg.payload.camera_id, msg.payload);
          store.updateStream(msg.payload.camera_id, {
            inferenceFps: msg.payload.overlay?.inference_fps,
            inferenceLatencyMs: msg.payload.overlay?.latency_ms,
            detectionCounts: msg.payload.overlay?.counts,
          });
        }
        break;
      case WS_EVENTS.INFERENCE_METRICS:
        if (msg.payload?.camera_id) {
          store.updateInferenceMetrics(msg.payload.camera_id, msg.payload);
        }
        break;
      case WS_EVENTS.RUNTIME_STATUS:
        useMonitoringStore.setState({ runtime: msg.payload });
        store.pushEvent(msg);
        break;
      default:
        break;
    }
  });

  return wsUnsub;
}

export function teardownMonitoringRealtime() {
  if (wsUnsub) {
    wsUnsub();
    wsUnsub = null;
  }
  monitoringWsClient.disconnect();
}

export default useMonitoringStore;
