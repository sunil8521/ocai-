import { useState } from "react"
import { Link } from "react-router"
import {
  LuAward,
  LuCircleCheck,
  LuCirclePlus,
  LuCircleX,
  LuClipboardList,
  LuClock3,
  LuUsers,
} from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { StatCard } from "@/components/common/StatCard"
import { StatusBadge } from "@/components/common/StatusBadge"
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
} from "@/components/common/StateFeedback"
import { extractApiErrorMessage, formatDate } from "@/lib/formatters"
import { useAdminDashboardQuery } from "../hooks/useAdminQueries"
import { NominationReviewDialog } from "../components/NominationReviewDialog"
import type { Nomination } from "@/types/nomination"

export function AdminDashboardPage() {
  const dashboardQuery = useAdminDashboardQuery()
  const [selectedNomination, setSelectedNomination] =
    useState<Nomination | null>(null)

  const stats = dashboardQuery.data?.stats
  const recentNominations = dashboardQuery.data?.recentNominations ?? []

  const total = stats?.totalNominations || 0
  const pendingPct = total > 0 ? Math.round(((stats?.pendingNominations ?? 0) / total) * 100) : 0
  const acceptedPct = total > 0 ? Math.round(((stats?.acceptedNominations ?? 0) / total) * 100) : 0
  const rejectedPct = total > 0 ? Math.round(((stats?.rejectedNominations ?? 0) / total) * 100) : 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of OCAI Awards 2026 registrations, categories, and nomination review progress."
        actions={
          <Button
            nativeButton={false}
            render={<Link to="/admin/nominations" />}
            size="lg"
            className="h-9 gap-1.5 bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6]"
          >
            <LuClipboardList className="size-4" />
            <span>Review Nominations</span>
          </Button>
        }
      />

      {dashboardQuery.isPending ? (
        <CardGridSkeleton count={5} />
      ) : dashboardQuery.isError ? (
        <ErrorState
          title="Unable to load dashboard statistics"
          message={extractApiErrorMessage(dashboardQuery.error)}
          onRetry={() => dashboardQuery.refetch()}
        />
      ) : (
        <>
          {/* 5 Required KPI Cards matching Design 2 */}
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
            <StatCard
              label="Registered Users"
              value={stats?.totalUsers ?? 0}
              icon={<LuUsers className="size-4" />}
              iconBgClassName="bg-[#F3EEFD] text-[#6D28D9]"
            />
            <StatCard
              label="Total Nominations"
              value={stats?.totalNominations ?? 0}
              icon={<LuClipboardList className="size-4" />}
              iconBgClassName="bg-purple-100 text-[#6D28D9]"
            />
            <StatCard
              label="Pending"
              value={stats?.pendingNominations ?? 0}
              icon={<LuClock3 className="size-4" />}
              iconBgClassName="bg-amber-100 text-amber-700"
            />
            <StatCard
              label="Accepted"
              value={stats?.acceptedNominations ?? 0}
              icon={<LuCircleCheck className="size-4" />}
              iconBgClassName="bg-emerald-100 text-emerald-700"
            />
            <StatCard
              label="Rejected"
              value={stats?.rejectedNominations ?? 0}
              icon={<LuCircleX className="size-4" />}
              iconBgClassName="bg-rose-100 text-rose-700"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-12">
            {/* Status Breakdown & Recent Submissions */}
            <Card className="border border-border bg-white shadow-xs xl:col-span-8">
              <CardHeader className="border-b border-border/70 pb-3">
                <CardTitle className="font-heading text-base font-bold">
                  Nominations Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 pt-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                      <span>Pending Review</span>
                      <span>{pendingPct}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-amber-100">
                      <div
                        className="h-full rounded-full bg-amber-500 transition-[width] duration-500 ease-out"
                        style={{ width: `${pendingPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
                      <span>Accepted</span>
                      <span>{acceptedPct}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 ease-out"
                        style={{ width: `${acceptedPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-rose-900">
                      <span>Rejected</span>
                      <span>{rejectedPct}%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-rose-100">
                      <div
                        className="h-full rounded-full bg-rose-500 transition-[width] duration-500 ease-out"
                        style={{ width: `${rejectedPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-sm font-bold text-foreground">
                      Recent Submissions
                    </h3>
                    <Link
                      to="/admin/nominations"
                      className="text-xs font-semibold text-[#6D28D9] hover:underline"
                    >
                      View all
                    </Link>
                  </div>

                  {recentNominations.length > 0 ? (
                    <div className="divide-y divide-border rounded-xl border border-border">
                      {recentNominations.map((nomination) => (
                        <div
                          key={nomination.id}
                          className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-[#6D28D9]">
                                {nomination.nominationId}
                              </span>
                              <span className="truncate text-xs font-semibold text-foreground">
                                {nomination.nomineeName}
                              </span>
                            </div>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {nomination.award?.title} •{" "}
                              {formatDate(nomination.createdAt)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <StatusBadge status={nomination.status} />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 px-2.5 text-xs"
                              onClick={() => setSelectedNomination(nomination)}
                            >
                              Review
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No nominations submitted yet"
                      description="Recent nominations will appear here as customers submit entries."
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions Card matching Design 2 */}
            <div className="space-y-4 xl:col-span-4">
              <Card className="border border-border bg-white shadow-xs">
                <CardHeader className="border-b border-border/70 pb-3">
                  <CardTitle className="font-heading text-base font-bold">
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 pt-4">
                  <Button
                    nativeButton={false}
                    render={<Link to="/admin/awards?create=1" />}
                    variant="outline"
                    size="lg"
                    className="h-10 w-full justify-start gap-2.5 text-xs font-semibold"
                  >
                    <LuCirclePlus className="size-4 text-[#6D28D9]" />
                    <span>Create Award Category</span>
                  </Button>

                  <Button
                    nativeButton={false}
                    render={<Link to="/admin/nominations" />}
                    variant="outline"
                    size="lg"
                    className="h-10 w-full justify-start gap-2.5 text-xs font-semibold"
                  >
                    <LuClipboardList className="size-4 text-[#6D28D9]" />
                    <span>Manage Nominations</span>
                  </Button>

                  <Button
                    nativeButton={false}
                    render={<Link to="/admin/users" />}
                    variant="outline"
                    size="lg"
                    className="h-10 w-full justify-start gap-2.5 text-xs font-semibold"
                  >
                    <LuUsers className="size-4 text-[#6D28D9]" />
                    <span>View Users</span>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border border-border bg-white shadow-xs">
                <CardContent className="flex items-center gap-3.5 py-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3EEFD] text-[#6D28D9]">
                    <LuAward className="size-5" />
                  </div>
                  <div>
                    <p className="font-heading text-lg font-bold text-foreground">
                      {stats?.activeAwards ?? 0} / {stats?.totalAwards ?? 0}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Active Award Categories Open
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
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
