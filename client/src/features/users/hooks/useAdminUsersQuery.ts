import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { usersApi } from "../api/usersApi"
import { queryKeys } from "@/lib/queryKeys"
import type { AdminUserFilters } from "@/types/user"

export function useAdminUsersQuery(filters: AdminUserFilters = {}) {
  return useQuery({
    queryKey: queryKeys.admin.users(filters),
    queryFn: () => usersApi.getAdminUsers(filters),
    placeholderData: keepPreviousData,
  })
}

export function useAdminUserDetailQuery(userId: string | null) {
  return useQuery({
    queryKey: queryKeys.admin.userDetail(userId ?? ""),
    queryFn: () => usersApi.getAdminUserDetail(userId!),
    enabled: Boolean(userId),
  })
}
