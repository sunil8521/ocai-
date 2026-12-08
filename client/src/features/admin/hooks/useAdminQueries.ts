import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import {
  adminApi,
  type UpdateNominationStatusPayload,
} from "../api/adminApi"
import { queryKeys } from "@/lib/queryKeys"
import { extractApiErrorMessage } from "@/lib/formatters"
import type { NominationFilters } from "@/types/nomination"

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.admin.dashboard(),
    queryFn: adminApi.getDashboard,
  })
}

export function useAdminNominationsQuery(filters: NominationFilters = {}) {
  return useQuery({
    queryKey: queryKeys.admin.nominations(filters),
    queryFn: () => adminApi.getNominations(filters),
    placeholderData: keepPreviousData,
  })
}

export function useUpdateNominationStatusMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateNominationStatusPayload
    }) => adminApi.updateNominationStatus(id, payload),
    onSuccess: (nomination) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.nominations.all })
      toast.success(
        `Nomination ${nomination.nominationId} marked as ${nomination.status}`
      )
    },
    onError: (error) => {
      toast.error(
        extractApiErrorMessage(error, "Failed to update nomination status")
      )
    },
  })
}
