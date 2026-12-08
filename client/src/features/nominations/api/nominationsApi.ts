import { apiClient } from "@/lib/apiClient"
import type { ApiResponse, PaginationMeta } from "@/types/api"
import type { NominationQuota } from "@/types/auth"
import type {
  CreateNominationInput,
  Nomination,
  NominationFilters,
} from "@/types/nomination"

export interface MyNominationsResult {
  nominations: Nomination[]
  quota: NominationQuota
  meta?: PaginationMeta
}

export const nominationsApi = {
  async submitNomination(payload: CreateNominationInput): Promise<Nomination> {
    const res = await apiClient.post<ApiResponse<{ nomination: Nomination }>>(
      "/nominations",
      payload
    )
    return res.data.data.nomination
  },

  async getMyNominations(
    filters: NominationFilters = {}
  ): Promise<MyNominationsResult> {
    const params: Record<string, string | number> = {}
    if (filters.search?.trim()) params.search = filters.search.trim()
    if (filters.status && filters.status !== "all") params.status = filters.status
    if (filters.page) params.page = filters.page
    if (filters.limit) params.limit = filters.limit

    const res = await apiClient.get<
      ApiResponse<{ nominations: Nomination[]; quota: NominationQuota }>
    >("/nominations/me", { params })

    return {
      nominations: res.data.data.nominations,
      quota: res.data.data.quota,
      meta: res.data.meta,
    }
  },
}
