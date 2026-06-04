import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useLayoutStore = create(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      theme: 'light',
      globalSearchOpen: false,

      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
      toggleMobileSidebar: () => set({ mobileSidebarOpen: !get().mobileSidebarOpen }),
      setTheme: (theme) => {
        document.documentElement.setAttribute('data-shell-theme', theme);
        set({ theme });
      },
      setGlobalSearchOpen: (open) => set({ globalSearchOpen: open }),
      toggleGlobalSearch: () => set({ globalSearchOpen: !get().globalSearchOpen }),
    }),
    {
      name: 'garuda-edge-layout',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          document.documentElement.setAttribute('data-shell-theme', state.theme);
        }
      },
    }
  )
);

export default useLayoutStore;
