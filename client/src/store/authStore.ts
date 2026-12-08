import { create } from "zustand"
import type { AuthUser } from "@/types/auth"

interface AuthState {
  user: AuthUser | null
  isHydrating: boolean
  setSession: (user: AuthUser) => void
  updateUser: (user: AuthUser) => void
  clearSession: () => void
  setHydrating: (isHydrating: boolean) => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isHydrating: true,
  setSession: (user) => set({ user, isHydrating: false }),
  updateUser: (user) => set({ user }),
  clearSession: () => set({ user: null, isHydrating: false }),
  setHydrating: (isHydrating) => set({ isHydrating }),
}))
