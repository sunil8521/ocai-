import { useState } from "react"
import { useSearchParams } from "react-router"
import { LuAward, LuCirclePlus, LuLoaderCircle, LuPencil } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageHeader } from "@/components/common/PageHeader"
import { PaginationControls } from "@/components/common/PaginationControls"
import { ActiveBadge } from "@/components/common/StatusBadge"
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "@/components/common/StateFeedback"
import { useUrlListParams } from "@/hooks/useUrlListParams"
import { AGE_GROUPS, AWARD_TRACKS } from "@/lib/constants"
import { extractApiErrorMessage, formatDate } from "@/lib/formatters"
import { AwardFilters } from "@/features/awards/components/AwardFilters"
import { AwardFormDialog } from "@/features/awards/components/AwardFormDialog"
import {
  useAdminAwardsQuery,
  useCreateAwardMutation,
  useUpdateAwardMutation,
} from "@/features/awards/hooks/useAwardsQuery"
import type {
  AgeGroup,
  Award,
  AwardTrack,
  CreateAwardInput,
} from "@/types/award"

const VALID_TRACKS = ["all", ...AWARD_TRACKS] as const
const VALID_AGE_GROUPS = ["all", ...AGE_GROUPS.map((g) => g.value)] as const
const VALID_ACTIVE_FILTERS = ["all", "true", "false"] as const
const ADMIN_AWARDS_LIMITS = [10, 20, 50] as const
const ADMIN_AWARDS_DEFAULT_FILTERS = {
  track: "all" as AwardTrack | "all",
  ageGroup: "all" as AgeGroup | "all",
  isActive: "all" as "all" | "true" | "false",
}
const ADMIN_AWARDS_VALIDATORS = {
  track: VALID_TRACKS,
  ageGroup: VALID_AGE_GROUPS,
  isActive: VALID_ACTIVE_FILTERS,
}
const ADMIN_AWARDS_PRESERVED_KEYS = ["create"] as const

export function AdminAwardsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [formOpen, setFormOpen] = useState(false)
  const [editingAward, setEditingAward] = useState<Award | null>(null)

  const isCreateParam = searchParams.get("create") === "1"
  const dialogOpen = formOpen || isCreateParam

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
    defaultLimit: 10,
    allowedLimits: ADMIN_AWARDS_LIMITS,
    defaultFilters: ADMIN_AWARDS_DEFAULT_FILTERS,
    validators: ADMIN_AWARDS_VALIDATORS,
    preservedKeys: ADMIN_AWARDS_PRESERVED_KEYS,
  })

  const awardsQuery = useAdminAwardsQuery({
    search,
    track: filters.track,
    ageGroup: filters.ageGroup,
    isActive: filters.isActive,
    page,
    limit,
  })

  const [togglingAwardId, setTogglingAwardId] = useState<string | null>(null)
  const createMutation = useCreateAwardMutation()
  const updateMutation = useUpdateAwardMutation()

  const handleSaveAward = async (values: CreateAwardInput) => {
    if (editingAward) {
      await updateMutation.mutateAsync({
        id: editingAward.id,
        payload: values,
      })
    } else {
      await createMutation.mutateAsync(values)
    }
    setFormOpen(false)
    setEditingAward(null)
  }

  const handleToggleActive = (award: Award, nextActive: boolean) => {
    setTogglingAwardId(award.id)
    updateMutation.mutate(
      {
        id: award.id,
        payload: { isActive: nextActive },
      },
      {
        onSettled: () => setTogglingAwardId(null),
      }
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Award Category Management"
        description="Create new award categories, edit details and eligibility criteria, and activate or deactivate categories."
        actions={
          <Button
            type="button"
            size="lg"
            onClick={() => {
              setEditingAward(null)
              setFormOpen(true)
            }}
            className="h-9 gap-1.5 bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6]"
          >
            <LuCirclePlus className="size-4" />
            <span>Create Award</span>
          </Button>
        }
      />

      <AwardFilters
        search={search}
        onSearchChange={setSearch}
        track={filters.track}
        onTrackChange={(val) => setFilter("track", val)}
        ageGroup={filters.ageGroup}
        onAgeGroupChange={(val) => setFilter("ageGroup", val)}
        isActiveFilter={filters.isActive}
        onIsActiveFilterChange={(val) => setFilter("isActive", val)}
        isLoading={awardsQuery.isFetching && !awardsQuery.isPending}
        onReset={resetAll}
      />

      {awardsQuery.isPending ? (
        <TableSkeleton rows={6} />
      ) : awardsQuery.isError ? (
        <ErrorState
          title="Unable to load awards"
          message={extractApiErrorMessage(awardsQuery.error)}
          onRetry={() => awardsQuery.refetch()}
        />
      ) : awardsQuery.data && awardsQuery.data.awards.length > 0 ? (
        <Card
          className={`border border-border bg-white p-3 shadow-xs transition-opacity duration-200 sm:p-4 ${
            awardsQuery.isFetching ? "opacity-65" : "opacity-100"
          }`}
        >
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {awardsQuery.data.awards.map((award) => (
              <div
                key={award.id}
                className="space-y-3 rounded-xl border border-border bg-[#F9FAFB]/60 p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {award.title}
                    </p>
                    <p className="text-[11px] font-medium text-[#6D28D9]">
                      {award.track}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Switch
                      checked={award.isActive}
                      disabled={togglingAwardId === award.id}
                      onCheckedChange={(checked) =>
                        handleToggleActive(award, checked)
                      }
                      aria-label={`Toggle ${award.title} active status`}
                    />
                    <ActiveBadge isActive={award.isActive} />
                    {togglingAwardId === award.id && (
                      <LuLoaderCircle
                        className="size-3.5 animate-spin text-[#6D28D9]"
                        aria-label="Updating award status"
                      />
                    )}
                  </div>
                </div>

                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {award.description}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span>{award.eligibilityCriteria.length} criteria</span>
                  <span>&bull;</span>
                  {award.eligibleAgeGroups.slice(0, 3).map((group) => (
                    <span
                      key={group}
                      className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-foreground ring-1 ring-border"
                    >
                      {group}
                    </span>
                  ))}
                  {award.eligibleAgeGroups.length > 3 && (
                    <span className="text-[10px]">
                      +{award.eligibleAgeGroups.length - 3}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                  <span>Updated {formatDate(award.updatedAt)}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 px-3 text-xs font-semibold text-foreground"
                    onClick={() => {
                      setEditingAward(award)
                      setFormOpen(true)
                    }}
                  >
                    <LuPencil className="size-3.5" />
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Track</TableHead>
                  <TableHead>Criteria</TableHead>
                  <TableHead>Eligible Ages</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {awardsQuery.data.awards.map((award) => (
                  <TableRow key={award.id}>
                    <TableCell>
                      <div className="max-w-64 space-y-0.5">
                        <p className="truncate font-semibold text-foreground">
                          {award.title}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {award.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {award.track}
                    </TableCell>
                    <TableCell>
                      {award.eligibilityCriteria.length} criteria
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {award.eligibleAgeGroups.slice(0, 3).map((group) => (
                          <span
                            key={group}
                            className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium"
                          >
                            {group}
                          </span>
                        ))}
                        {award.eligibleAgeGroups.length > 3 && (
                          <span className="text-[10px] text-muted-foreground">
                            +{award.eligibleAgeGroups.length - 3}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Switch
                          checked={award.isActive}
                          disabled={togglingAwardId === award.id}
                          onCheckedChange={(checked) =>
                            handleToggleActive(award, checked)
                          }
                          aria-label={`Toggle ${award.title} active status`}
                        />
                        <ActiveBadge isActive={award.isActive} />
                        {togglingAwardId === award.id && (
                          <LuLoaderCircle
                            className="size-3.5 animate-spin text-[#6D28D9]"
                            aria-label="Updating award status"
                          />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(award.updatedAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 px-2.5 text-xs font-semibold"
                        onClick={() => {
                          setEditingAward(award)
                          setFormOpen(true)
                        }}
                      >
                        <LuPencil className="size-3.5" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4">
            <PaginationControls
              meta={awardsQuery.data.meta}
              onPageChange={setPage}
              onLimitChange={setLimit}
              pageSizeOptions={ADMIN_AWARDS_LIMITS}
              isLoading={awardsQuery.isFetching && !awardsQuery.isPending}
            />
          </div>
        </Card>
      ) : (
        <EmptyState
          icon={<LuAward className="size-5" />}
          title="No award categories found"
          description="Create your first OCAI Awards 2026 category to open nominations."
          action={
            <Button
              type="button"
              size="lg"
              onClick={() => {
                setEditingAward(null)
                setFormOpen(true)
              }}
              className="bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
            >
              Create Award Category
            </Button>
          }
        />
      )}

      <AwardFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) {
            setEditingAward(null)
            if (isCreateParam) {
              setSearchParams(
                (prev) => {
                  const next = new URLSearchParams(prev)
                  next.delete("create")
                  return next
                },
                { replace: true }
              )
            }
          }
        }}
        editingAward={isCreateParam ? null : editingAward}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onSubmit={handleSaveAward}
      />
    </div>
  )
}
