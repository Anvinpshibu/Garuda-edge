import { create } from 'zustand';

const usePlaybackStore = create((set) => ({
  selectedEvent: null,
  shareModalOpen: false,
  sharePosition: { top: 0, left: 0 },
  exportModalOpen: false,
  exportProgress: 0,
  exportStatus: 'idle', // idle, preparing, compressing, complete, error

  setSelectedEvent: (event) => set({ selectedEvent: event }),
  
  openShareModal: (event, position) => set({ selectedEvent: event, shareModalOpen: true, sharePosition: position || { top: 0, left: 0 } }),
  closeShareModal: () => set({ shareModalOpen: false, selectedEvent: null }),

  openExportModal: (event) => set({ selectedEvent: event, exportModalOpen: true }),
  closeExportModal: () => set({ exportModalOpen: false, selectedEvent: null, exportProgress: 0, exportStatus: 'idle' }),

  setExportProgress: (progress) => set({ exportProgress: progress }),
  setExportStatus: (status) => set({ exportStatus: status }),
}));

export default usePlaybackStore;
