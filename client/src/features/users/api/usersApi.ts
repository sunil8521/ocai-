import { apiClient } from "@/lib/apiClient"
import type { ApiResponse, PaginationMeta } from "@/types/api"
import type {
  AdminUserDetail,
  AdminUserFilters,
  AdminUserSummary,
} from "@/types/user"

export interface AdminUsersResult {
  users: AdminUserSummary[]
  meta?: PaginationMeta
}

export const usersApi = {
  async getAdminUsers(
    filters: AdminUserFilters = {}
  ): Promise<AdminUsersResult> {
    const params: Record<string, string | number> = {}
    if (filters.search?.trim()) params.search = filters.search.trim()
    if (filters.role && filters.role !== "all") params.role = filters.role
    if (filters.page) params.page = filters.page
    if (filters.limit) params.limit = filters.limit

    const res = await apiClient.get<
      ApiResponse<{ users: AdminUserSummary[] }>
    >("/admin/users", { params })

    return {
      users: res.data.data.users,
      meta: res.data.meta,
    }
  },

  async getAdminUserDetail(id: string): Promise<AdminUserDetail> {
    const res = await apiClient.get<ApiResponse<AdminUserDetail>>(
      `/admin/users/${id}`
    )
    return res.data.data
  },
}
