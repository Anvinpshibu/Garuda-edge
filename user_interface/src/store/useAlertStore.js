import { create } from 'zustand';
import { alertWsClient } from '@/services/alerts/wsClient';
import { WS_EVENTS } from '@/features/alerts/constants';
import { normalizeAlert, normalizeIncident } from '@/services/alerts/alertApi';

const useAlertStore = create((set, get) => ({
  alerts: [],
  incidents: [],
  stats: null,
  meta: null,
  events: [],
  filters: { search: '', severity: '', status: '', camera_id: '' },
  wsStatus: 'disconnected',
  selectedAlertId: null,
  selectedIncidentId: null,

  setOverview: (data) =>
    set({
      stats: data.alert_stats,
      meta: { ...data.alert_meta, incident_states: data.incident_meta?.incident_states },
      incidents: (data.recent_incidents || []).map(normalizeIncident),
      events: (data.recent_events || []).slice(0, 100),
    }),

  setAlerts: (alerts) => set({ alerts }),
  setIncidents: (incidents) => set({ incidents }),
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters } }),
  setWsStatus: (wsStatus) => set({ wsStatus }),
  setSelectedAlertId: (id) => set({ selectedAlertId: id, selectedIncidentId: null }),
  setSelectedIncidentId: (id) => set({ selectedIncidentId: id, selectedAlertId: null }),

  upsertAlert: (raw) => {
    const a = normalizeAlert(raw);
    const list = get().alerts;
    const idx = list.findIndex((x) => x.id === a.id);
    if (idx >= 0) {
      const next = [...list];
      next[idx] = a;
      set({ alerts: next });
    } else {
      set({ alerts: [a, ...list].slice(0, 200) });
    }
  },

  upsertIncident: (raw) => {
    const i = normalizeIncident(raw);
    const list = get().incidents;
    const idx = list.findIndex((x) => x.id === i.id);
    if (idx >= 0) {
      const next = [...list];
      next[idx] = i;
      set({ incidents: next });
    } else {
      set({ incidents: [i, ...list].slice(0, 100) });
    }
  },

  pushEvent: (event) => {
    set({ events: [{ ...event, id: `${event.type}-${Date.now()}` }, ...get().events].slice(0, 100) });
  },
}));

let wsUnsub = null;

export function initAlertRealtime() {
  if (wsUnsub) return wsUnsub;

  alertWsClient.setStatusHandler((s) => useAlertStore.getState().setWsStatus(s));

  wsUnsub = alertWsClient.subscribe((msg) => {
    const store = useAlertStore.getState();
    switch (msg.type) {
      case WS_EVENTS.ALERT_NEW:
      case WS_EVENTS.ALERT_UPDATED:
      case WS_EVENTS.ALERT_ACKNOWLEDGED:
      case WS_EVENTS.ALERT_ESCALATED:
      case WS_EVENTS.ALERT_RESOLVED:
        store.upsertAlert(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.INCIDENT_CREATED:
      case WS_EVENTS.INCIDENT_UPDATED:
      case WS_EVENTS.INCIDENT_RESOLVED:
        store.upsertIncident(msg.payload);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.INCIDENT_NOTE:
        store.pushEvent(msg);
        break;
      default:
        break;
    }
  });

  alertWsClient.connect();
  return wsUnsub;
}

export function teardownAlertRealtime() {
  wsUnsub?.();
  wsUnsub = null;
  alertWsClient.disconnect();
}

export default useAlertStore;
