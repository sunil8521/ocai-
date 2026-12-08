import { create } from "zustand"

interface UiState {
  adminSidebarCollapsed: boolean
  mobileNavOpen: boolean
  toggleAdminSidebar: () => void
  setMobileNavOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  adminSidebarCollapsed: false,
  mobileNavOpen: false,
  toggleAdminSidebar: () =>
    set((state) => ({ adminSidebarCollapsed: !state.adminSidebarCollapsed })),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
}))
