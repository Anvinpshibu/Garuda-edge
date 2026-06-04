import { create } from 'zustand';
import { runtimeWsClient } from '@/services/runtime/wsClient';
import { WS_EVENTS } from '@/features/runtime/constants';

const MAX_EVENTS = 100;
const MAX_LOGS = 200;

const useRuntimeStore = create((set, get) => ({
  runtime: null,
  health: null,
  metrics: null,
  pipelines: [],
  activeModels: [],
  events: [],
  logs: [],
  alerts: [],
  wsStatus: 'disconnected',
  diagnosticsOpen: false,

  setOverview: (data) =>
    set({
      runtime: data.runtime,
      health: data.health,
      metrics: data.metrics,
      pipelines: data.runtime?.pipelines || [],
      activeModels: data.runtime?.active_models || [],
      events: (data.recentEvents || []).slice(0, MAX_EVENTS),
    }),

  setWsStatus: (wsStatus) => set({ wsStatus }),

  updateRuntimeState: (state, message) =>
    set((s) => ({
      runtime: s.runtime ? { ...s.runtime, state, message: message || s.runtime.message } : s.runtime,
    })),

  updateMetrics: (metrics) => set({ metrics }),

  updatePipeline: (pipelineId, patch) =>
    set({
      pipelines: get().pipelines.map((p) =>
        p.pipeline_id === pipelineId ? { ...p, ...patch } : p
      ),
    }),

  pushEvent: (event) => {
    const events = [{ ...event, id: `${event.type}-${Date.now()}` }, ...get().events].slice(0, MAX_EVENTS);
    set({ events });
  },

  pushLog: (logEntry) => {
    const logs = [logEntry, ...get().logs].slice(0, MAX_LOGS);
    set({ logs });
  },

  pushAlert: (alert) => {
    const alerts = [{ ...alert, id: alert.title + Date.now() }, ...get().alerts].slice(0, 20);
    set({ alerts });
  },

  setLogs: (logs) => set({ logs }),
  setDiagnosticsOpen: (diagnosticsOpen) => set({ diagnosticsOpen }),
}));

let wsUnsub = null;

export function initRuntimeRealtime(setWsStatus) {
  if (wsUnsub) return wsUnsub;

  runtimeWsClient.setStatusHandler((status) => {
    setWsStatus?.(status);
    useRuntimeStore.getState().setWsStatus(status);
  });

  wsUnsub = runtimeWsClient.subscribe((msg) => {
    const store = useRuntimeStore.getState();

    switch (msg.type) {
      case WS_EVENTS.RUNTIME_STATUS:
        store.updateRuntimeState(msg.payload.state, msg.payload.message);
        store.pushEvent(msg);
        break;
      case WS_EVENTS.PIPELINE_STATUS:
        if (msg.payload.pipeline_id) {
          store.updatePipeline(msg.payload.pipeline_id, msg.payload);
        }
        store.pushEvent(msg);
        break;
      case WS_EVENTS.RUNTIME_METRICS:
        store.updateMetrics(msg.payload);
        break;
      case WS_EVENTS.RUNTIME_LOGS:
        store.pushLog(msg.payload);
        break;
      case WS_EVENTS.RUNTIME_ALERT:
        store.pushAlert(msg.payload);
        store.pushEvent(msg);
        break;
      default:
        break;
    }
  });

  runtimeWsClient.connect();
  return wsUnsub;
}

export function teardownRuntimeRealtime() {
  if (wsUnsub) {
    wsUnsub();
    wsUnsub = null;
  }
  runtimeWsClient.disconnect();
}

export default useRuntimeStore;
