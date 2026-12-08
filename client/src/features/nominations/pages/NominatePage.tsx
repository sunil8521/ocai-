import { Link, useParams, useSearchParams } from "react-router"
import { LuArrowLeft } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/common/PageHeader"
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
} from "@/components/common/StateFeedback"
import { extractApiErrorMessage } from "@/lib/formatters"
import { useAuthMeQuery } from "@/features/auth/hooks/useSessionBootstrap"
import { useAwardsQuery } from "@/features/awards/hooks/useAwardsQuery"
import { NominationForm } from "../components/NominationForm"
import { NominationQuotaBanner } from "../components/NominationQuotaBanner"

export function NominatePage() {
  const { awardId: paramAwardId } = useParams()
  const [searchParams] = useSearchParams()
  const initialAwardId = paramAwardId ?? searchParams.get("awardId") ?? ""

  const authMeQuery = useAuthMeQuery()
  const awardsQuery = useAwardsQuery({ limit: 50, page: 1 })

  const quota = authMeQuery.data?.quota
  const usedCategories = quota?.usedCategories ?? 0
  const nominatedAwardIds = quota?.nominatedAwardIds ?? []
  const quotaReached = quota !== undefined && quota.remainingCategories <= 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Submit a Nomination"
        description="Nominate yourself or someone inspiring for OCAI Awards 2026. All fields are validated against award rules."
        actions={
          <Button
            nativeButton={false}
            render={<Link to="/awards" />}
            variant="outline"
            size="lg"
            className="h-9 gap-1.5 text-xs font-semibold"
          >
            <LuArrowLeft className="size-3.5" />
            <span>Back to Awards</span>
          </Button>
        }
      />

      <NominationQuotaBanner
        usedCategories={usedCategories}
        showCta={false}
      />

      {awardsQuery.isPending ? (
        <CardGridSkeleton count={3} />
      ) : awardsQuery.isError ? (
        <ErrorState
          title="Unable to load award categories"
          message={extractApiErrorMessage(awardsQuery.error)}
          onRetry={() => awardsQuery.refetch()}
        />
      ) : awardsQuery.data && awardsQuery.data.awards.length > 0 ? (
        <NominationForm
          awards={awardsQuery.data.awards}
          initialAwardId={initialAwardId}
          nominatedAwardIds={nominatedAwardIds}
          quotaReached={quotaReached}
        />
      ) : (
        <EmptyState
          title="No active award categories available"
          description="Nominations cannot be submitted until at least one award category is active."
        />
      )}
    </div>
  )
}
