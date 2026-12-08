import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { nominationsApi } from "../api/nominationsApi"
import { queryKeys } from "@/lib/queryKeys"
import { extractApiErrorMessage } from "@/lib/formatters"
import type {
  CreateNominationInput,
  NominationFilters,
} from "@/types/nomination"

export function useMyNominationsQuery(filters: NominationFilters = {}) {
  return useQuery({
    queryKey: queryKeys.nominations.mine(filters),
    queryFn: () => nominationsApi.getMyNominations(filters),
    placeholderData: keepPreviousData,
  })
}

export function useSubmitNominationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateNominationInput) =>
      nominationsApi.submitNomination(payload),
    onSuccess: (nomination) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.nominations.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      toast.success(
        `Nomination submitted! Tracking ID: ${nomination.nominationId}`
      )
    },
    onError: (error) => {
      toast.error(
        extractApiErrorMessage(error, "Could not submit your nomination.")
      )
    },
  })
}
