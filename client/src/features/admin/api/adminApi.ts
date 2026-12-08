import { apiClient } from "@/lib/apiClient"
import type { ApiResponse, PaginationMeta } from "@/types/api"
import type {
  Nomination,
  NominationFilters,
  NominationStatus,
} from "@/types/nomination"
import type { AdminDashboardPayload } from "@/types/user"

export interface AdminNominationsResult {
  nominations: Nomination[]
  meta?: PaginationMeta
}

export interface UpdateNominationStatusPayload {
  status: Extract<NominationStatus, "Accepted" | "Rejected">
  adminRemarks?: string
}

export const adminApi = {
  async getDashboard(): Promise<AdminDashboardPayload> {
    const res =
      await apiClient.get<ApiResponse<AdminDashboardPayload>>(
        "/admin/dashboard"
      )
    return res.data.data
  },

  async getNominations(
    filters: NominationFilters = {}
  ): Promise<AdminNominationsResult> {
    const params: Record<string, string | number> = {}
    if (filters.search?.trim()) params.search = filters.search.trim()
    if (filters.status && filters.status !== "all") params.status = filters.status
    if (filters.awardId && filters.awardId !== "all") {
      params.awardId = filters.awardId
    }
    if (filters.ageGroup && filters.ageGroup !== "all") {
      params.ageGroup = filters.ageGroup
    }
    if (filters.nominationType && filters.nominationType !== "all") {
      params.nominationType = filters.nominationType
    }
    if (filters.page) params.page = filters.page
    if (filters.limit) params.limit = filters.limit

    const res = await apiClient.get<
      ApiResponse<{ nominations: Nomination[] }>
    >("/admin/nominations", { params })

    return {
      nominations: res.data.data.nominations,
      meta: res.data.meta,
    }
  },

  async updateNominationStatus(
    id: string,
    payload: UpdateNominationStatusPayload
  ): Promise<Nomination> {
    const res = await apiClient.patch<ApiResponse<{ nomination: Nomination }>>(
      `/admin/nominations/${id}/status`,
      payload
    )
    return res.data.data.nomination
  },
}
