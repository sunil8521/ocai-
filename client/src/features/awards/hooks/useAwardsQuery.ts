import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { awardsApi } from "../api/awardsApi"
import { queryKeys } from "@/lib/queryKeys"
import { extractApiErrorMessage } from "@/lib/formatters"
import type {
  AwardFilters,
  CreateAwardInput,
  UpdateAwardInput,
} from "@/types/award"

export function useAwardsQuery(filters: AwardFilters = {}) {
  return useQuery({
    queryKey: queryKeys.awards.list(filters),
    queryFn: () => awardsApi.getAwards(filters),
    placeholderData: keepPreviousData,
  })
}

export function useAdminAwardsQuery(filters: AwardFilters = {}) {
  return useQuery({
    queryKey: queryKeys.admin.awards(filters),
    queryFn: () => awardsApi.getAdminAwards(filters),
    placeholderData: keepPreviousData,
  })
}

export function useCreateAwardMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAwardInput) => awardsApi.createAward(payload),
    onSuccess: (award) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.awards.all })
      queryClient.invalidateQueries({ queryKey: ["admin", "awards"] })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard() })
      toast.success(`Award "${award.title}" created`)
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, "Failed to create award"))
    },
  })
}

export function useUpdateAwardMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAwardInput }) =>
      awardsApi.updateAward(id, payload),
    onSuccess: (award) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.awards.all })
      queryClient.invalidateQueries({ queryKey: ["admin", "awards"] })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard() })
      toast.success(`Award "${award.title}" updated`)
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, "Failed to update award"))
    },
  })
}
