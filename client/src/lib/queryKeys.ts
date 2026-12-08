import type { AwardFilters } from "@/types/award"
import type { NominationFilters } from "@/types/nomination"
import type { AdminUserFilters } from "@/types/user"

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  awards: {
    all: ["awards"] as const,
    list: (filters: AwardFilters = {}) =>
      [...queryKeys.awards.all, "list", filters] as const,
    detail: (id: string) => [...queryKeys.awards.all, "detail", id] as const,
  },
  nominations: {
    all: ["nominations"] as const,
    mine: (filters: NominationFilters = {}) =>
      [...queryKeys.nominations.all, "me", filters] as const,
  },
  admin: {
    all: ["admin"] as const,
    dashboard: () => [...queryKeys.admin.all, "dashboard"] as const,
    nominations: (filters: NominationFilters = {}) =>
      [...queryKeys.admin.all, "nominations", filters] as const,
    awards: (filters: AwardFilters = {}) =>
      [...queryKeys.admin.all, "awards", filters] as const,
    users: (filters: AdminUserFilters = {}) =>
      [...queryKeys.admin.all, "users", filters] as const,
    userDetail: (id: string) =>
      [...queryKeys.admin.all, "users", "detail", id] as const,
  },
} as const
