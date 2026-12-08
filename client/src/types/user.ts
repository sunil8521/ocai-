import type { Nomination } from "./nomination"
import type { UserRole } from "./auth"

export interface AdminUserSummary {
  id: string
  fullName: string
  email: string
  mobileNumber: string
  role: UserRole
  isActive: boolean
  nominationCount: number
  createdAt: string
}

export interface AdminUserDetail {
  user: AdminUserSummary
  nominations: Nomination[]
}

export interface AdminUserFilters {
  search?: string
  role?: UserRole | "all"
  page?: number
  limit?: number
}

export interface AdminDashboardStats {
  totalUsers: number
  totalNominations: number
  pendingNominations: number
  acceptedNominations: number
  rejectedNominations: number
  activeAwards: number
  totalAwards: number
}

export interface AdminDashboardPayload {
  stats: AdminDashboardStats
  recentNominations: Nomination[]
}
