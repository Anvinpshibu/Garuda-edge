import { create } from 'zustand';
import { analyticsWsClient } from '@/services/analytics/wsClient';
import { WS_EVENTS } from '@/features/analytics/constants';
import { normalizeMetric, normalizeCameraAnalytics } from '@/services/analytics/analyticsApi';

const useAnalyticsStore = create((set, get) => ({
  kpis: null,
  trend24h: [],
  trend7d: [],
  cameras: [],
  timeline: [],
  events: [],
  realtime: null,
  meta: null,
  scope: null,
  filters: { search: '', analytics_type: '', range: '24h' },
  wsStatus: 'disconnected',

  setOverview: (data) =>
    set({
      kpis: data.kpis,
      trend24h: data.trend_24h || [],
      cameras: (data.camera_analytics || []).map(normalizeCameraAnalytics),
      timeline: data.timeline || [],
      events: (data.recent_events || []).slice(0, 100),
      scope: data.scope,
      meta: data.config ? { ...data.config } : null,
    }),

  setTrend7d: (points) => set({ trend7d: points }),
  setRealtime: (realtime) => set({ realtime }),
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters } }),
  setWsStatus: (wsStatus) => set({ wsStatus }),

  updateKpis: (kpis) => set({ kpis }),
  updateTrend: (points) => set({ trend24h: points }),

  pushEvent: (event) => {
    set({ events: [{ ...event, id: `${event.type}-${Date.now()}` }, ...get().events].slice(0, 100) });
  },

  upsertMetric: (raw) => {
    const m = normalizeMetric(raw);
    if (!m) return;
    get().pushEvent({ type: WS_EVENTS.ANALYTICS_AGGREGATION, payload: m, timestamp: new Date().toISOString() });
  },
}));

let wsUnsub = null;

export function initAnalyticsRealtime() {
  if (wsUnsub) return wsUnsub;

  analyticsWsClient.setStatusHandler((s) => useAnalyticsStore.getState().setWsStatus(s));

  wsUnsub = analyticsWsClient.subscribe((msg) => {
    const store = useAnalyticsStore.getState();
    switch (msg.type) {
      case WS_EVENTS.ANALYTICS_KPI:
        store.updateKpis(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.ANALYTICS_TREND:
        if (msg.payload?.points) store.updateTrend(msg.payload.points);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.ANALYTICS_UPDATED:
      case WS_EVENTS.ANALYTICS_AGGREGATION:
      case WS_EVENTS.ANALYTICS_ALERT:
        store.upsertMetric(msg.payload);
        break;
      default:
        break;
    }
  });

  analyticsWsClient.connect();
  return wsUnsub;
}

export function teardownAnalyticsRealtime() {
  wsUnsub?.();
  wsUnsub = null;
  analyticsWsClient.disconnect();
}

export default useAnalyticsStore;
