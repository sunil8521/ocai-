import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { authApi } from "../api/authApi"
import { queryKeys } from "@/lib/queryKeys"
import { useAuthStore } from "@/store/authStore"

export function useAuthMeQuery() {
  const user = useAuthStore((state) => state.user)
  const updateUser = useAuthStore((state) => state.updateUser)

  const query = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: authApi.fetchMe,
    enabled: Boolean(user),
    staleTime: 1000 * 60,
  })

  useEffect(() => {
    if (query.data?.user) {
      updateUser(query.data.user)
    }
  }, [query.data, updateUser])

  return query
}
