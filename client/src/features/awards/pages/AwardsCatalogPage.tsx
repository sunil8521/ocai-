import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { LuArrowLeft, LuAward } from "react-icons/lu"
import { PageHeader } from "@/components/common/PageHeader"
import { PaginationControls } from "@/components/common/PaginationControls"
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
} from "@/components/common/StateFeedback"
import { useUrlListParams } from "@/hooks/useUrlListParams"
import { AGE_GROUPS, AWARD_TRACKS } from "@/lib/constants"
import { extractApiErrorMessage } from "@/lib/formatters"
import { useAuthStore } from "@/store/authStore"
import { useAuthMeQuery } from "@/features/auth/hooks/useSessionBootstrap"
import { LandingNavbar } from "@/features/landing/components/LandingNavbar"
import { CtaAndFooterSection } from "@/features/landing/components/CtaAndFooterSection"
import { AwardCard } from "../components/AwardCard"
import { AwardDetailDialog } from "../components/AwardDetailDialog"
import { AwardFilters } from "../components/AwardFilters"
import { useAwardsQuery } from "../hooks/useAwardsQuery"
import type { AgeGroup, Award, AwardTrack } from "@/types/award"

const VALID_TRACKS = ["all", ...AWARD_TRACKS] as const
const VALID_AGE_GROUPS = ["all", ...AGE_GROUPS.map((g) => g.value)] as const
const CATALOG_LIMITS = [6, 9, 12, 24] as const
const CATALOG_DEFAULT_FILTERS = {
  track: "all" as AwardTrack | "all",
  ageGroup: "all" as AgeGroup | "all",
}
const CATALOG_VALIDATORS = {
  track: VALID_TRACKS,
  ageGroup: VALID_AGE_GROUPS,
}

export function AwardsCatalogSection() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const authMeQuery = useAuthMeQuery()

  const [selectedAward, setSelectedAward] = useState<Award | null>(null)

  const {
    search,
    filters,
    page,
    limit,
    setSearch,
    setFilter,
    setPage,
    setLimit,
    resetAll,
  } = useUrlListParams({
    defaultLimit: 9,
    allowedLimits: CATALOG_LIMITS,
    defaultFilters: CATALOG_DEFAULT_FILTERS,
    validators: CATALOG_VALIDATORS,
  })

  const awardsQuery = useAwardsQuery({
    search,
    track: filters.track,
    ageGroup: filters.ageGroup,
    page,
    limit,
  })

  const quota = authMeQuery.data?.quota
  const nominatedAwardIds = quota?.nominatedAwardIds ?? []
  const quotaReached =
    quota !== undefined && quota.remainingCategories <= 0

  const handleNominate = (award: Award) => {
    const target = `/nominate?awardId=${award.id}`
    if (!user) {
      navigate("/login", { state: { from: target } })
      return
    }
    if (user.role === "admin") {
      navigate("/admin/awards")
      return
    }
    navigate(target)
  }

  return (
    <div className="space-y-6">
      <AwardFilters
        search={search}
        onSearchChange={setSearch}
        track={filters.track}
        onTrackChange={(val) => setFilter("track", val)}
        ageGroup={filters.ageGroup}
        onAgeGroupChange={(val) => setFilter("ageGroup", val)}
        isLoading={awardsQuery.isFetching && !awardsQuery.isPending}
        onReset={resetAll}
      />

      {awardsQuery.isPending ? (
        <CardGridSkeleton count={6} />
      ) : awardsQuery.isError ? (
        <ErrorState
          title="Could not load award categories"
          message={extractApiErrorMessage(awardsQuery.error)}
          onRetry={() => awardsQuery.refetch()}
        />
      ) : awardsQuery.data && awardsQuery.data.awards.length > 0 ? (
        <>
          <div
            className={`grid gap-5 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-3 ${
              awardsQuery.isFetching ? "opacity-65" : "opacity-100"
            }`}
          >
            {awardsQuery.data.awards.map((award) => (
              <AwardCard
                key={award.id}
                award={award}
                onViewDetails={setSelectedAward}
                onNominate={handleNominate}
                isAlreadyNominated={nominatedAwardIds.includes(award.id)}
                quotaReached={quotaReached}
              />
            ))}
          </div>

          <PaginationControls
            meta={awardsQuery.data.meta}
            onPageChange={setPage}
            onLimitChange={setLimit}
            pageSizeOptions={CATALOG_LIMITS}
            isLoading={awardsQuery.isFetching && !awardsQuery.isPending}
          />
        </>
      ) : (
        <EmptyState
          icon={<LuAward className="size-5" />}
          title="No matching award categories"
          description="Try adjusting your search keywords or track and age filters."
        />
      )}

      <AwardDetailDialog
        award={selectedAward}
        open={Boolean(selectedAward)}
        onOpenChange={(open) => {
          if (!open) setSelectedAward(null)
        }}
        onNominate={handleNominate}
        isAlreadyNominated={
          selectedAward ? nominatedAwardIds.includes(selectedAward.id) : false
        }
        quotaReached={quotaReached}
      />
    </div>
  )
}

export function AwardsCatalogPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)

  // Clean workbench view inside CustomerLayout when signed in as customer
  if (user?.role === "customer") {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Award Categories"
          description="Explore active OCAI Awards 2026 categories, review eligibility criteria, and submit your nomination."
        />
        <AwardsCatalogSection />
      </div>
    )
  }

  const handlePublicNominate = () => {
    if (!user) {
      navigate("/login", { state: { from: "/nominate" } })
      return
    }
    if (user.role === "admin") {
      navigate("/admin/awards")
      return
    }
    navigate("/nominate")
  }

  // Visually rich public catalog page matching LandingPage aesthetics
  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <LandingNavbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-[#140529] via-[#270D4C] to-[#41167C] pt-28 pb-12 text-white sm:pt-32 sm:pb-16">
        <div
          className="pointer-events-none absolute -top-24 right-0 size-80 rounded-full bg-[#A855F7]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-12 size-72 rounded-full bg-[#F59E0B]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <Link
            to="/"
            className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-purple-200/80 transition hover:text-white"
          >
            <LuArrowLeft className="size-3.5" />
            <span>Back to Home</span>
          </Link>

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold tracking-[0.2em] text-purple-100 uppercase">
              <span
                className="size-2 rounded-full bg-[#F59E0B]"
                aria-hidden="true"
              />
              OCAI Awards 2026 Directory
            </div>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">
              Explore Award{" "}
              <span className="font-serif font-medium italic tracking-normal text-[#F59E0B]">
                Categories
              </span>
            </h1>
            <p className="max-w-2xl text-base leading-[1.7] text-purple-100/85">
              Search active categories by domain or eligible age group, inspect
              full eligibility criteria, and start a nomination in seconds.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-10">
        <AwardsCatalogSection />
      </main>

      <CtaAndFooterSection onNominate={handlePublicNominate} />
    </div>
  )
}
