import { apiClient } from "@/lib/apiClient"
import type { ApiResponse, PaginationMeta } from "@/types/api"
import type {
  Award,
  AwardFilters,
  CreateAwardInput,
  UpdateAwardInput,
} from "@/types/award"

export interface AwardListResult {
  awards: Award[]
  meta?: PaginationMeta
}

function buildAwardParams(filters: AwardFilters) {
  const params: Record<string, string | number> = {}
  if (filters.search?.trim()) params.search = filters.search.trim()
  if (filters.track && filters.track !== "all") params.track = filters.track
  if (filters.ageGroup && filters.ageGroup !== "all") {
    params.ageGroup = filters.ageGroup
  }
  if (filters.isActive && filters.isActive !== "all") {
    params.isActive = filters.isActive
  }
  if (filters.page) params.page = filters.page
  if (filters.limit) params.limit = filters.limit
  return params
}

export const awardsApi = {
  async getAwards(filters: AwardFilters = {}): Promise<AwardListResult> {
    const res = await apiClient.get<ApiResponse<{ awards: Award[] }>>("/awards", {
      params: buildAwardParams(filters),
    })
    return {
      awards: res.data.data.awards,
      meta: res.data.meta,
    }
  },

  async getAwardById(id: string): Promise<Award> {
    const res = await apiClient.get<ApiResponse<{ award: Award }>>(
      `/awards/${id}`
    )
    return res.data.data.award
  },

  async getAdminAwards(filters: AwardFilters = {}): Promise<AwardListResult> {
    const res = await apiClient.get<ApiResponse<{ awards: Award[] }>>(
      "/admin/awards",
      {
        params: buildAwardParams(filters),
      }
    )
    return {
      awards: res.data.data.awards,
      meta: res.data.meta,
    }
  },

  async createAward(payload: CreateAwardInput): Promise<Award> {
    const res = await apiClient.post<ApiResponse<{ award: Award }>>(
      "/admin/awards",
      payload
    )
    return res.data.data.award
  },

  async updateAward(id: string, payload: UpdateAwardInput): Promise<Award> {
    const res = await apiClient.patch<ApiResponse<{ award: Award }>>(
      `/admin/awards/${id}`,
      payload
    )
    return res.data.data.award
  },
}
