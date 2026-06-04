import { create } from 'zustand';
import { detectionWsClient } from '@/services/detections/wsClient';
import { WS_EVENTS } from '@/features/detections/constants';
import { normalizeDetection } from '@/services/detections/detectionApi';

const MAX_EVENTS = 100;

const useDetectionStore = create((set, get) => ({
  detections: [],
  stats: null,
  meta: null,
  events: [],
  filters: { search: '', detection_type: '', severity: '', status: '', camera_id: '' },
  wsStatus: 'disconnected',
  selectedId: null,

  setDetections: (detections) => set({ detections }),
  setStats: (stats) => set({ stats: stats?.stats || stats }),
  setMeta: (meta) => set({ meta }),
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters } }),
  setSelectedId: (selectedId) => set({ selectedId }),
  setWsStatus: (wsStatus) => set({ wsStatus }),

  upsertDetection: (raw) => {
    const d = normalizeDetection(raw);
    const list = get().detections;
    const idx = list.findIndex((x) => x.id === d.id);
    if (idx >= 0) {
      const next = [...list];
      next[idx] = d;
      set({ detections: next });
    } else {
      set({ detections: [d, ...list].slice(0, 200) });
    }
  },

  pushEvent: (event) => {
    const events = [{ ...event, id: `${event.type}-${Date.now()}` }, ...get().events].slice(0, MAX_EVENTS);
    set({ events });
  },
}));

let wsUnsub = null;

export function initDetectionRealtime() {
  if (wsUnsub) return wsUnsub;

  detectionWsClient.setStatusHandler((status) => {
    useDetectionStore.getState().setWsStatus(status);
  });

  wsUnsub = detectionWsClient.subscribe((msg) => {
    const store = useDetectionStore.getState();
    switch (msg.type) {
      case WS_EVENTS.DETECTION_NEW:
        store.upsertDetection(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.DETECTION_UPDATED:
      case WS_EVENTS.DETECTION_RESOLVED:
      case WS_EVENTS.DETECTION_ESCALATED:
        store.upsertDetection(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.DETECTION_SNAPSHOT:
      case WS_EVENTS.DETECTION_DIAGNOSTICS:
      case WS_EVENTS.DETECTION_FRAME:
        store.pushEvent(msg);
        break;
      default:
        break;
    }
  });

  detectionWsClient.connect();
  return wsUnsub;
}

export function teardownDetectionRealtime() {
  wsUnsub?.();
  wsUnsub = null;
  detectionWsClient.disconnect();
}

export default useDetectionStore;
