import { useState } from "react"
import { Link } from "react-router"
import {
  LuAward,
  LuCheck,
  LuCirclePlus,
  LuClock3,
  LuFileText,
} from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"
import { StatCard } from "@/components/common/StatCard"
import { StatusBadge } from "@/components/common/StatusBadge"
import { useAuthStore } from "@/store/authStore"
import { useAuthMeQuery } from "@/features/auth/hooks/useSessionBootstrap"
import { AwardsCatalogSection } from "@/features/awards/pages/AwardsCatalogPage"
import { MAX_AWARD_CATEGORIES } from "@/lib/constants"
import { formatDate } from "@/lib/formatters"
import { useMyNominationsQuery } from "../hooks/useNominations"
import { NominationQuotaBanner } from "../components/NominationQuotaBanner"
import { NominationDetailDialog } from "../components/NominationCard"
import type { Nomination } from "@/types/nomination"

export function CustomerDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const authMeQuery = useAuthMeQuery()
  const myNominationsQuery = useMyNominationsQuery({ page: 1, limit: 3 })
  const acceptedNominationsQuery = useMyNominationsQuery({
    status: "Accepted",
    page: 1,
    limit: 1,
  })
  const [selectedNomination, setSelectedNomination] =
    useState<Nomination | null>(null)

  const usedCategories = authMeQuery.data?.quota.usedCategories ?? 0
  const remainingCategories =
    authMeQuery.data?.quota.remainingCategories ??
    Math.max(MAX_AWARD_CATEGORIES - usedCategories, 0)
  const recentNominations = myNominationsQuery.data?.nominations ?? []
  const totalSubmitted =
    myNominationsQuery.data?.meta?.total ?? recentNominations.length
  const acceptedCount = acceptedNominationsQuery.data?.meta?.total ?? 0

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.fullName ?? "Nominee"}`}
        description="Manage your OCAI Awards 2026 nomination allowance, track recent entries, and explore active categories."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              nativeButton={false}
              render={<Link to="/my-nominations" />}
              variant="outline"
              size="lg"
              className="h-9 gap-1.5 text-xs font-semibold"
            >
              <LuFileText className="size-4 text-[#6D28D9]" />
              <span>My Nominations</span>
            </Button>
            {remainingCategories > 0 && (
              <Button
                nativeButton={false}
                render={<Link to="/nominate" />}
                size="lg"
                className="h-9 gap-1.5 bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6]"
              >
                <LuCirclePlus className="size-4" />
                <span>Nominate Now</span>
              </Button>
            )}
          </div>
        }
      />

      {/* Clean Functional Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Categories Used"
          value={`${usedCategories} / ${MAX_AWARD_CATEGORIES}`}
          icon={<LuAward className="size-4" />}
          iconBgClassName="bg-[#F3EEFD] text-[#6D28D9]"
          description={`${remainingCategories} ${remainingCategories === 1 ? "slot" : "slots"} remaining`}
        />
        <StatCard
          label="Submitted Nominations"
          value={totalSubmitted}
          icon={<LuClock3 className="size-4" />}
          iconBgClassName="bg-amber-50 text-amber-700"
          description="Tracked with unique OCAI-2026 IDs"
        />
        <StatCard
          label="Accepted Entries"
          value={acceptedCount}
          icon={<LuCheck className="size-4" />}
          iconBgClassName="bg-emerald-50 text-emerald-700"
          description="Approved by review committee"
        />
      </div>

      <NominationQuotaBanner usedCategories={usedCategories} />

      {/* Recent Nominations Snapshot (only shown when customer has entries) */}
      {recentNominations.length > 0 && (
        <Card className="border border-border bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/70 pb-3">
            <CardTitle className="font-heading text-base font-bold">
              Recent Submissions
            </CardTitle>
            <Link
              to="/my-nominations"
              className="text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {recentNominations.map((nomination) => (
              <div
                key={nomination.id}
                className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#6D28D9]">
                      {nomination.nominationId}
                    </span>
                    <span className="truncate text-xs font-semibold text-foreground">
                      {nomination.award?.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Nominee: {nomination.nomineeName} &bull; Submitted{" "}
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
                    Details
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Available Award Categories
          </h2>
          <p className="text-xs text-muted-foreground">
            Search and filter dynamic award categories below, or select Nominate
            Now to apply.
          </p>
        </div>

        <AwardsCatalogSection />
      </section>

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
