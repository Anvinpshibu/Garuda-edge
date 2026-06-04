import { create } from 'zustand';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    type: 'alert',
    severity: 'critical',
    title: 'Perimeter breach detected',
    message: 'Camera zone A — motion confidence 94%',
    timestamp: new Date(Date.now() - 120000).toISOString(),
    read: false,
  },
  {
    id: 'n2',
    type: 'system',
    severity: 'info',
    title: 'Runtime health nominal',
    message: 'AI inference pipeline operating within thresholds',
    timestamp: new Date(Date.now() - 600000).toISOString(),
    read: false,
  },
  {
    id: 'n3',
    type: 'alert',
    severity: 'warning',
    title: 'Stream latency elevated',
    message: 'Camera 3 RTSP feed latency above 400ms',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    read: true,
  },
];

const useNotificationStore = create((set, get) => ({
  notifications: INITIAL_NOTIFICATIONS,
  panelOpen: false,

  unreadCount: () => get().notifications.filter((n) => !n.read).length,

  setPanelOpen: (open) => set({ panelOpen: open }),
  togglePanel: () => set({ panelOpen: !get().panelOpen }),

  markAsRead: (id) =>
    set({
      notifications: get().notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }),

  markAllRead: () =>
    set({
      notifications: get().notifications.map((n) => ({ ...n, read: true })),
    }),

  addNotification: (notification) =>
    set({
      notifications: [
        {
          id: crypto.randomUUID(),
          read: false,
          timestamp: new Date().toISOString(),
          ...notification,
        },
        ...get().notifications,
      ],
    }),
}));

export default useNotificationStore;
