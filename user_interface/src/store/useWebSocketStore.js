import { create } from 'zustand';
import { monitoringWsClient } from '@/services/monitoring/wsClient';

const useWebSocketStore = create((set, get) => ({
  status: 'disconnected',
  lastConnectedAt: null,
  lastError: null,
  reconnectAttempts: 0,

  setStatus: (status, error = null) =>
    set({
      status,
      lastError: error,
      lastConnectedAt: status === 'connected' ? new Date().toISOString() : get().lastConnectedAt,
      reconnectAttempts: status === 'connecting' ? get().reconnectAttempts + 1 : get().reconnectAttempts,
    }),

  connect: () => {
    set({ status: 'connecting', lastError: null });
    monitoringWsClient.setStatusHandler((status, error) => {
      get().setStatus(status, error);
    });
    monitoringWsClient.connect();
  },

  disconnect: () => {
    monitoringWsClient.disconnect();
    set({ status: 'disconnected', lastError: null, reconnectAttempts: 0 });
  },

  reset: () => {
    monitoringWsClient.disconnect();
    set({
      status: 'disconnected',
      lastConnectedAt: null,
      lastError: null,
      reconnectAttempts: 0,
    });
  },
}));

export default useWebSocketStore;
