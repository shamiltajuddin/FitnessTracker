import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NavTab } from "@/types";

interface AppState {
  activeTab: NavTab;
  sidebarOpen: boolean;

  setActiveTab: (tab: NavTab) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeTab: "dashboard",
      sidebarOpen: false,

      setActiveTab: (tab) => set({ activeTab: tab }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    }),
    {
      name: "nutripulse-app",
    }
  )
);
