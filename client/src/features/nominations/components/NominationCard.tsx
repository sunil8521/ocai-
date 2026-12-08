import { LuExternalLink, LuMail, LuPhone, LuShield, LuTrophy, LuUser } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { StatusBadge } from "@/components/common/StatusBadge"
import { formatDate, formatDateTime } from "@/lib/formatters"
import type { Nomination } from "@/types/nomination"

interface NominationCardProps {
  nomination: Nomination
  onViewDetails: (nomination: Nomination) => void
}

export function NominationCard({
  nomination,
  onViewDetails,
}: NominationCardProps) {
  return (
    <Card className="border border-border bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-sm">
      <CardContent className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-amber-200/70 bg-[#FEF6E7] text-[#D97706]">
            <LuTrophy className="size-7" />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-[#F3EEFD] px-2 py-0.5 font-mono text-[11px] font-bold text-[#6D28D9]">
                {nomination.nominationId}
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                {nomination.nominationType === "self"
                  ? "Self Nomination"
                  : "Nominated Someone Else"}
              </span>
            </div>

            <h3 className="font-heading text-base font-bold text-foreground">
              {nomination.award?.title ?? "Award Category"}
            </h3>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>
                <strong className="font-medium text-foreground">Nominee:</strong>{" "}
                {nomination.nomineeName} ({nomination.ageGroup} yrs)
              </span>
              <span>
                <strong className="font-medium text-foreground">
                  Submitted:
                </strong>{" "}
                {formatDate(nomination.createdAt)}
              </span>
            </div>

            {nomination.adminRemarks && (
              <p className="pt-1 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Committee Remark:
                </span>{" "}
                {nomination.adminRemarks}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/60 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <StatusBadge status={nomination.status} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 px-3 text-xs font-semibold"
            onClick={() => onViewDetails(nomination)}
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

interface NominationDetailDialogProps {
  nomination: Nomination | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NominationDetailDialog({
  nomination,
  open,
  onOpenChange,
}: NominationDetailDialogProps) {
  if (!nomination) {
    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <span className="rounded-md bg-[#F3EEFD] px-2.5 py-0.5 font-mono text-xs font-bold text-[#6D28D9]">
              {nomination.nominationId}
            </span>
            <StatusBadge status={nomination.status} />
          </div>
          <DialogTitle className="pt-1 font-heading text-lg font-bold">
            {nomination.award?.title}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Submitted on {formatDateTime(nomination.createdAt)} •{" "}
            {nomination.nominationType === "self"
              ? "Self Nomination"
              : "Nominated by Registered Member"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-xs">
          <div className="rounded-xl border border-border bg-[#F9FAFB] p-3.5 space-y-2.5">
            <h4 className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase text-foreground">
              <LuUser className="size-3.5 text-[#6D28D9]" />
              Nominee Information
            </h4>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <span className="text-muted-foreground">Full Name:</span>
                <p className="font-semibold text-foreground">
                  {nomination.nomineeName}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Age Group:</span>
                <p className="font-semibold text-foreground">
                  {nomination.ageGroup} Years
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <LuMail className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 break-all">{nomination.nomineeEmail}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <LuPhone className="size-3.5 shrink-0 text-muted-foreground" />
                <span>{nomination.nomineeMobile}</span>
              </div>
            </div>
            <div>
              <a
                href={nomination.socialProfileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#6D28D9] hover:underline"
              >
                <span>View Social Media Profile</span>
                <LuExternalLink className="size-3" />
              </a>
            </div>
          </div>

          {nomination.ageGroup === "8-17" && nomination.guardianInfo && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-2">
              <h4 className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase text-amber-900">
                <LuShield className="size-3.5" />
                Parent / Legal Guardian Details
              </h4>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-muted-foreground">Guardian Name:</span>
                  <p className="font-semibold text-foreground">
                    {nomination.guardianInfo.fullName}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Relationship:</span>
                  <p className="font-semibold text-foreground">
                    {nomination.guardianInfo.relationship}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Mobile:</span>
                  <p className="font-medium text-foreground">
                    {nomination.guardianInfo.mobileNumber}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span>
                  <p className="break-all font-medium text-foreground">
                    {nomination.guardianInfo.email}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <h4 className="font-heading text-xs font-bold uppercase text-foreground">
              Biography &amp; Achievements
            </h4>
            <p className="whitespace-pre-line rounded-xl border border-border bg-white p-3.5 text-xs/relaxed text-foreground">
              {nomination.biography}
            </p>
          </div>

          {nomination.adminRemarks && (
            <div className="rounded-xl border border-purple-200 bg-[#F3EEFD]/60 p-3.5">
              <h4 className="font-heading text-xs font-bold uppercase text-[#6D28D9]">
                Admin Review Remarks
              </h4>
              <p className="mt-1 text-xs/relaxed text-foreground">
                {nomination.adminRemarks}
              </p>
              {nomination.reviewedAt && (
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Reviewed on {formatDateTime(nomination.reviewedAt)}
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-border pt-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
