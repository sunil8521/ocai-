import { useState } from "react"
import { Link } from "react-router"
import { LuCirclePlus, LuFileText, LuRotateCcw } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DebouncedSearchInput } from "@/components/common/DebouncedSearchInput"
import { PageHeader } from "@/components/common/PageHeader"
import { PaginationControls } from "@/components/common/PaginationControls"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/common/StateFeedback"
import { useUrlListParams } from "@/hooks/useUrlListParams"
import { NOMINATION_STATUSES } from "@/lib/constants"
import { extractApiErrorMessage } from "@/lib/formatters"
import { useMyNominationsQuery } from "../hooks/useNominations"
import {
  NominationCard,
  NominationDetailDialog,
} from "../components/NominationCard"
import { NominationQuotaBanner } from "../components/NominationQuotaBanner"
import type { Nomination, NominationStatus } from "@/types/nomination"

const statusItems = [
  { value: "all", label: "All Statuses" },
  ...NOMINATION_STATUSES.map((status) => ({ value: status, label: status })),
]

const VALID_STATUSES = ["all", ...NOMINATION_STATUSES] as const
const MY_NOMINATIONS_LIMITS = [5, 10, 20] as const
const MY_DEFAULT_FILTERS = {
  status: "all" as NominationStatus | "all",
}
const MY_VALIDATORS = {
  status: VALID_STATUSES,
}

export function MyNominationsPage() {
  const [selectedNomination, setSelectedNomination] =
    useState<Nomination | null>(null)

  const {
    search,
    filters,
    page,
    limit,
    hasActiveFilters,
    setSearch,
    setFilter,
    setPage,
    setLimit,
    resetAll,
  } = useUrlListParams({
    defaultLimit: 10,
    allowedLimits: MY_NOMINATIONS_LIMITS,
    defaultFilters: MY_DEFAULT_FILTERS,
    validators: MY_VALIDATORS,
  })

  const nominationsQuery = useMyNominationsQuery({
    search,
    status: filters.status,
    page,
    limit,
  })

  const quota = nominationsQuery.data?.quota

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Nominations"
        description="Track all your submitted OCAI Awards 2026 nominations, unique IDs, and review status."
        actions={
          <Button
            nativeButton={false}
            render={<Link to="/nominate" />}
            size="lg"
            className="h-9 gap-1.5 bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6]"
          >
            <LuCirclePlus className="size-4" />
            <span>New Nomination</span>
          </Button>
        }
      />

      {quota && (
        <NominationQuotaBanner
          usedCategories={quota.usedCategories}
          maxCategories={quota.maxCategories}
          showCta={false}
        />
      )}

      {/* Search & Status Filter (URL-synced) */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-3.5 shadow-xs sm:flex-row sm:items-center">
        <DebouncedSearchInput
          value={search}
          onDebouncedChange={setSearch}
          isLoading={
            nominationsQuery.isFetching && !nominationsQuery.isPending
          }
          ariaLabel="Search my nominations"
          placeholder="Search by Nomination ID, nominee name, or email..."
        />

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.status}
            items={statusItems}
            onValueChange={(val) =>
              setFilter("status", (val as NominationStatus | "all") ?? "all")
            }
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-44">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {statusItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={resetAll}
              className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <LuRotateCcw className="size-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Results */}
      {nominationsQuery.isPending ? (
        <TableSkeleton rows={4} />
      ) : nominationsQuery.isError ? (
        <ErrorState
          title="Unable to load your nominations"
          message={extractApiErrorMessage(nominationsQuery.error)}
          onRetry={() => nominationsQuery.refetch()}
        />
      ) : nominationsQuery.data &&
        nominationsQuery.data.nominations.length > 0 ? (
        <div
          className={`space-y-3 transition-opacity duration-200 ${
            nominationsQuery.isFetching ? "opacity-65" : "opacity-100"
          }`}
        >
          {nominationsQuery.data.nominations.map((nomination) => (
            <NominationCard
              key={nomination.id}
              nomination={nomination}
              onViewDetails={setSelectedNomination}
            />
          ))}

          <PaginationControls
            meta={nominationsQuery.data.meta}
            onPageChange={setPage}
            onLimitChange={setLimit}
            pageSizeOptions={MY_NOMINATIONS_LIMITS}
            isLoading={
              nominationsQuery.isFetching && !nominationsQuery.isPending
            }
          />
        </div>
      ) : (
        <EmptyState
          icon={<LuFileText className="size-5" />}
          title="No nominations submitted yet"
          description="Browse award categories and submit a nomination for yourself or someone inspiring."
          action={
            <Button
              nativeButton={false}
              render={<Link to="/awards" />}
              size="lg"
              className="bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
            >
              Explore Award Categories
            </Button>
          }
        />
      )}

      <NominationDetailDialog
        nomination={selectedNomination}
        open={Boolean(selectedNomination)}
        onOpenChange={(open) => {
          if (!open) setSelectedNomination(null)
        }}
      />
    </div>
  )
}
