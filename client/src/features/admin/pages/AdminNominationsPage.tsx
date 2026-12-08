import { useState } from "react"
import { LuClipboardList, LuEye, LuRotateCcw } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { DebouncedSearchInput } from "@/components/common/DebouncedSearchInput"
import { PageHeader } from "@/components/common/PageHeader"
import { PaginationControls } from "@/components/common/PaginationControls"
import { StatusBadge } from "@/components/common/StatusBadge"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/common/StateFeedback"
import { useUrlListParams } from "@/hooks/useUrlListParams"
import { AGE_GROUPS, NOMINATION_STATUSES, NOMINATION_TYPES } from "@/lib/constants"
import { extractApiErrorMessage, formatDate } from "@/lib/formatters"
import { useAdminAwardsQuery } from "@/features/awards/hooks/useAwardsQuery"
import { useAdminNominationsQuery } from "../hooks/useAdminQueries"
import { NominationReviewDialog } from "../components/NominationReviewDialog"
import type { AgeGroup } from "@/types/award"
import type {
  Nomination,
  NominationStatus,
  NominationType,
} from "@/types/nomination"

const statusItems = [
  { value: "all", label: "All Statuses" },
  ...NOMINATION_STATUSES.map((s) => ({ value: s, label: s })),
]

const ageItems = [
  { value: "all", label: "All Ages" },
  ...AGE_GROUPS.map((g) => ({ value: g.value, label: `${g.value} yrs` })),
]

const typeItems = [
  { value: "all", label: "All Types" },
  ...NOMINATION_TYPES.map((t) => ({ value: t.value, label: t.label })),
]

const VALID_STATUSES = ["all", ...NOMINATION_STATUSES] as const
const VALID_AGE_GROUPS = ["all", ...AGE_GROUPS.map((g) => g.value)] as const
const VALID_TYPES = ["all", ...NOMINATION_TYPES.map((t) => t.value)] as const
const ADMIN_NOMINATIONS_LIMITS = [10, 20, 50] as const
const ADMIN_NOMINATIONS_DEFAULT_FILTERS = {
  status: "all" as NominationStatus | "all",
  awardId: "all",
  ageGroup: "all" as AgeGroup | "all",
  nominationType: "all" as NominationType | "all",
}
const ADMIN_NOMINATIONS_VALIDATORS = {
  status: VALID_STATUSES,
  ageGroup: VALID_AGE_GROUPS,
  nominationType: VALID_TYPES,
}

export function AdminNominationsPage() {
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
    allowedLimits: ADMIN_NOMINATIONS_LIMITS,
    defaultFilters: ADMIN_NOMINATIONS_DEFAULT_FILTERS,
    validators: ADMIN_NOMINATIONS_VALIDATORS,
  })

  const awardsQuery = useAdminAwardsQuery({ limit: 50, page: 1 })
  const nominationsQuery = useAdminNominationsQuery({
    search,
    status: filters.status,
    awardId: filters.awardId,
    ageGroup: filters.ageGroup,
    nominationType: filters.nominationType,
    page,
    limit,
  })

  const awardItems = [
    { value: "all", label: "All Awards" },
    ...(awardsQuery.data?.awards.map((a) => ({
      value: a.id,
      label: a.title,
    })) ?? []),
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nomination Management"
        description="Search, inspect complete nominee & guardian details, and accept or reject submissions with committee remarks."
      />

      {/* Search & Filters (URL-synced) */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-3.5 shadow-xs lg:flex-row lg:items-center">
        <DebouncedSearchInput
          value={search}
          onDebouncedChange={setSearch}
          isLoading={
            nominationsQuery.isFetching && !nominationsQuery.isPending
          }
          ariaLabel="Search nominations"
          placeholder="Search by Nomination ID, nominee name, email, or mobile..."
        />

        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <Select
            value={filters.status}
            items={statusItems}
            onValueChange={(val) =>
              setFilter("status", (val as NominationStatus | "all") ?? "all")
            }
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-auto sm:min-w-32">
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

          <Select
            value={filters.awardId}
            items={awardItems}
            onValueChange={(val) => setFilter("awardId", val ?? "all")}
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-auto sm:min-w-44">
              <SelectValue placeholder="All Awards" />
            </SelectTrigger>
            <SelectContent>
              {awardItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.ageGroup}
            items={ageItems}
            onValueChange={(val) =>
              setFilter("ageGroup", (val as AgeGroup | "all") ?? "all")
            }
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-auto sm:min-w-28">
              <SelectValue placeholder="All Ages" />
            </SelectTrigger>
            <SelectContent>
              {ageItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.nominationType}
            items={typeItems}
            onValueChange={(val) =>
              setFilter(
                "nominationType",
                (val as NominationType | "all") ?? "all"
              )
            }
          >
            <SelectTrigger className="h-9 w-full bg-white text-xs sm:w-auto sm:min-w-32">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              {typeItems.map((item) => (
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
              className="h-9 justify-center gap-1.5 text-xs text-muted-foreground sm:justify-start"
            >
              <LuRotateCcw className="size-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      {nominationsQuery.isPending ? (
        <TableSkeleton rows={6} />
      ) : nominationsQuery.isError ? (
        <ErrorState
          title="Unable to load nominations"
          message={extractApiErrorMessage(nominationsQuery.error)}
          onRetry={() => nominationsQuery.refetch()}
        />
      ) : nominationsQuery.data &&
        nominationsQuery.data.nominations.length > 0 ? (
        <Card
          className={`border border-border bg-white p-3 shadow-xs transition-opacity duration-200 sm:p-4 ${
            nominationsQuery.isFetching ? "opacity-65" : "opacity-100"
          }`}
        >
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {nominationsQuery.data.nominations.map((nomination) => {
              const submitter =
                typeof nomination.submittedBy === "object"
                  ? nomination.submittedBy
                  : null
              return (
                <div
                  key={nomination.id}
                  className="space-y-3 rounded-xl border border-border bg-[#F9FAFB]/60 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#6D28D9]">
                      {nomination.nominationId}
                    </span>
                    <StatusBadge status={nomination.status} />
                  </div>

                  <div className="space-y-1">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {nomination.award?.title}
                    </p>
                    <p className="text-xs font-medium text-foreground">
                      {nomination.nomineeName}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({nomination.ageGroup} yrs)
                      </span>
                    </p>
                    <p className="break-all text-[11px] text-muted-foreground">
                      {nomination.nomineeEmail}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                    <span>
                      By {submitter ? submitter.fullName : "—"} &bull;{" "}
                      {formatDate(nomination.createdAt)}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 px-3 text-xs font-semibold text-foreground"
                      onClick={() => setSelectedNomination(nomination)}
                    >
                      <LuEye className="size-3.5" />
                      Review
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Tablet & Desktop Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomination ID</TableHead>
                  <TableHead>Award Category</TableHead>
                  <TableHead>Nominee</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Submitted By</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nominationsQuery.data.nominations.map((nomination) => {
                  const submitter =
                    typeof nomination.submittedBy === "object"
                      ? nomination.submittedBy
                      : null
                  return (
                    <TableRow key={nomination.id}>
                      <TableCell className="font-mono font-bold text-[#6D28D9]">
                        {nomination.nominationId}
                      </TableCell>
                      <TableCell className="max-w-52 truncate font-medium text-foreground">
                        {nomination.award?.title}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="font-semibold text-foreground">
                            {nomination.nomineeName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {nomination.nomineeEmail}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{nomination.ageGroup}</TableCell>
                      <TableCell>
                        {submitter ? submitter.fullName : "—"}
                      </TableCell>
                      <TableCell>{formatDate(nomination.createdAt)}</TableCell>
                      <TableCell>
                        <StatusBadge status={nomination.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1.5 px-2.5 text-xs font-semibold"
                          onClick={() => setSelectedNomination(nomination)}
                        >
                          <LuEye className="size-3.5" />
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4">
            <PaginationControls
              meta={nominationsQuery.data.meta}
              onPageChange={setPage}
              onLimitChange={setLimit}
              pageSizeOptions={ADMIN_NOMINATIONS_LIMITS}
              isLoading={
                nominationsQuery.isFetching && !nominationsQuery.isPending
              }
            />
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={<LuClipboardList className="size-5" />}
          title="No nominations found"
          description="Try clearing your filters or check back after new submissions arrive."
        />
      )}

      <NominationReviewDialog
        nomination={selectedNomination}
        open={Boolean(selectedNomination)}
        onOpenChange={(open) => {
          if (!open) setSelectedNomination(null)
        }}
      />
    </div>
  )
}
