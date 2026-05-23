'use client';
import { create } from 'zustand';

interface ShellState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  mobileMoreOpen: boolean;
  commandOpen: boolean;
  newInspectionOpen: boolean;
  notificationsOpen: boolean;
  toggleSidebar: () => void;
  setMobileSidebar: (v: boolean) => void;
  setMobileMore: (v: boolean) => void;
  setCommand: (v: boolean) => void;
  setNewInspection: (v: boolean) => void;
  setNotifications: (v: boolean) => void;
}

export const useShellStore = create<ShellState>((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  mobileMoreOpen: false,
  commandOpen: false,
  newInspectionOpen: false,
  notificationsOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setMobileSidebar: (v) => set({ mobileSidebarOpen: v }),
  setMobileMore: (v) => set({ mobileMoreOpen: v }),
  setCommand: (v) => set({ commandOpen: v }),
  setNewInspection: (v) => set({ newInspectionOpen: v }),
  setNotifications: (v) => set({ notificationsOpen: v }),
}));
