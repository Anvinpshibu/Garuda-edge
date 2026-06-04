import { create } from 'zustand';
import { healthWsClient } from '@/services/health/wsClient';
import { WS_EVENTS } from '@/features/health/constants';
import { normalizeEdge } from '@/services/health/healthApi';

const useHealthStore = create((set, get) => ({
  edge: null,
  metrics: null,
  services: {},
  timeline: [],
  healthAlerts: [],
  recovery: null,
  events: [],
  logs: [],
  wsStatus: 'disconnected',

  setOverview: (data) =>
    set({
      edge: normalizeEdge(data.edge),
      healthAlerts: data.health_alerts || [],
      recovery: data.recovery,
      events: (data.recent_events || []).slice(0, 100),
    }),

  setMetrics: (metrics) => set({ metrics }),
  setServices: (services) => set({ services }),
  setTimeline: (timeline) => set({ timeline }),
  setLogs: (logs) => set({ logs }),
  setWsStatus: (wsStatus) => set({ wsStatus }),

  updateEdge: (raw) => set({ edge: normalizeEdge(raw) }),
  updateMetrics: (metrics) => set({ metrics }),
  updateServices: (services) => set({ services }),

  pushEvent: (event) => {
    set({ events: [{ ...event, id: `${event.type}-${Date.now()}` }, ...get().events].slice(0, 100) });
  },
}));

let wsUnsub = null;

export function initHealthRealtime() {
  if (wsUnsub) return wsUnsub;

  healthWsClient.setStatusHandler((s) => useHealthStore.getState().setWsStatus(s));

  wsUnsub = healthWsClient.subscribe((msg) => {
    const store = useHealthStore.getState();
    switch (msg.type) {
      case WS_EVENTS.EDGE_HEALTH:
        store.updateEdge(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.EDGE_METRICS:
        store.updateMetrics(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.EDGE_ALERT:
        if (msg.payload?.alerts) useHealthStore.setState({ healthAlerts: msg.payload.alerts });
        store.pushEvent(msg);
        break;
      case WS_EVENTS.SERVICE_STATUS:
        store.updateServices(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.RECOVERY_EVENT:
      case WS_EVENTS.DIAGNOSTICS_UPDATED:
        store.pushEvent(msg);
        break;
      default:
        break;
    }
  });

  healthWsClient.connect();
  return wsUnsub;
}

export function teardownHealthRealtime() {
  wsUnsub?.();
  wsUnsub = null;
  healthWsClient.disconnect();
}

export default useHealthStore;
