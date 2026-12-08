import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  LuCircleCheck,
  LuCircleX,
  LuExternalLink,
  LuLoaderCircle,
  LuMail,
  LuPhone,
  LuShield,
  LuUser,
} from "react-icons/lu"
import { cn } from "cn"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { StatusBadge } from "@/components/common/StatusBadge"
import { extractApiErrorMessage, formatDateTime } from "@/lib/formatters"
import {
  reviewNominationSchema,
  type ReviewNominationFormValues,
} from "../schemas/adminSchemas"
import { useUpdateNominationStatusMutation } from "../hooks/useAdminQueries"
import type { Nomination } from "@/types/nomination"

interface NominationReviewDialogProps {
  nomination: Nomination | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NominationReviewDialog({
  nomination,
  open,
  onOpenChange,
}: NominationReviewDialogProps) {
  const updateStatusMutation = useUpdateNominationStatusMutation()

  const form = useForm<ReviewNominationFormValues>({
    resolver: zodResolver(reviewNominationSchema),
    defaultValues: {
      status: "Accepted",
      adminRemarks: "",
    },
  })

  const { reset: resetMutation } = updateStatusMutation

  useEffect(() => {
    if (!open || !nomination) return
    resetMutation()
    form.reset({
      status: nomination.status === "Rejected" ? "Rejected" : "Accepted",
      adminRemarks: nomination.adminRemarks ?? "",
    })
  }, [open, nomination, form, resetMutation])

  const selectedDecision = useWatch({
    control: form.control,
    name: "status",
  })

  if (!nomination) {
    return null
  }

  const submitter =
    typeof nomination.submittedBy === "object" ? nomination.submittedBy : null

  const onSubmit = form.handleSubmit((values) => {
    updateStatusMutation.mutate(
      {
        id: nomination.id,
        payload: {
          status: values.status,
          adminRemarks: values.adminRemarks || undefined,
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false)
        },
      }
    )
  })

  const { errors } = form.formState

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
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
              : "Someone Else"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-xs">
          {/* Nominee + Submitter Info */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-border bg-[#F9FAFB] p-3.5">
              <h4 className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase text-foreground">
                <LuUser className="size-3.5 text-[#6D28D9]" />
                Nominee Details
              </h4>
              <p className="font-semibold text-foreground">
                {nomination.nomineeName}{" "}
                <span className="font-normal text-muted-foreground">
                  ({nomination.ageGroup} yrs)
                </span>
              </p>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <LuMail className="size-3.5 shrink-0" />
                <span className="min-w-0 break-all">{nomination.nomineeEmail}</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <LuPhone className="size-3.5 shrink-0" />
                <span>{nomination.nomineeMobile}</span>
              </div>
              <a
                href={nomination.socialProfileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#6D28D9] hover:underline"
              >
                <span>Open Social Profile</span>
                <LuExternalLink className="size-3" />
              </a>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-[#F9FAFB] p-3.5">
              <h4 className="font-heading text-xs font-bold uppercase text-foreground">
                Submitted By
              </h4>
              {submitter ? (
                <>
                  <p className="font-semibold text-foreground">
                    {submitter.fullName}
                  </p>
                  <p className="break-all text-muted-foreground">{submitter.email}</p>
                  {submitter.mobileNumber && (
                    <p className="text-muted-foreground">
                      {submitter.mobileNumber}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-muted-foreground">Registered Member</p>
              )}
            </div>
          </div>

          {/* Guardian Details if 8-17 */}
          {nomination.ageGroup === "8-17" && nomination.guardianInfo && (
            <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
              <h4 className="flex items-center gap-1.5 font-heading text-xs font-bold uppercase text-amber-900">
                <LuShield className="size-3.5" />
                Parent / Legal Guardian (8–17 Nominee)
              </h4>
              <div className="grid gap-2 sm:grid-cols-2">
                <p>
                  <span className="text-muted-foreground">Name:</span>{" "}
                  <strong>{nomination.guardianInfo.fullName}</strong>
                </p>
                <p>
                  <span className="text-muted-foreground">Relationship:</span>{" "}
                  <strong>{nomination.guardianInfo.relationship}</strong>
                </p>
                <p>
                  <span className="text-muted-foreground">Mobile:</span>{" "}
                  <strong>{nomination.guardianInfo.mobileNumber}</strong>
                </p>
                <p>
                  <span className="text-muted-foreground">Email:</span>{" "}
                  <strong>{nomination.guardianInfo.email}</strong>
                </p>
              </div>
            </div>
          )}

          {/* Biography */}
          <div className="space-y-1.5">
            <h4 className="font-heading text-xs font-bold uppercase text-foreground">
              Biography / Statement
            </h4>
            <p className="whitespace-pre-line rounded-xl border border-border bg-white p-3.5 text-xs/relaxed text-foreground">
              {nomination.biography}
            </p>
          </div>

          {/* Review Decision Form */}
          <form
            onSubmit={onSubmit}
            className="space-y-3 rounded-xl border border-purple-200 bg-[#F3EEFD]/50 p-4"
            noValidate
          >
            {updateStatusMutation.isError && (
              <Alert variant="destructive">
                <AlertDescription>
                  {extractApiErrorMessage(
                    updateStatusMutation.error,
                    "Unable to update nomination status."
                  )}
                </AlertDescription>
              </Alert>
            )}
            <h4 className="font-heading text-xs font-bold uppercase text-[#6D28D9]">
              Committee Review Decision
            </h4>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() =>
                  form.setValue("status", "Accepted", { shouldValidate: true })
                }
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition",
                  selectedDecision === "Accepted"
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                <LuCircleCheck className="size-4" />
                Accept Nomination
              </button>

              <button
                type="button"
                onClick={() =>
                  form.setValue("status", "Rejected", { shouldValidate: true })
                }
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition",
                  selectedDecision === "Rejected"
                    ? "border-rose-500 bg-rose-50 text-rose-800 ring-2 ring-rose-500/20"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                <LuCircleX className="size-4" />
                Reject Nomination
              </button>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-remarks">
                Admin Remarks{" "}
                {selectedDecision === "Rejected"
                  ? "(Required when rejecting)"
                  : "(Optional)"}
              </Label>
              <Textarea
                id="admin-remarks"
                rows={3}
                placeholder="Add committee notes or feedback visible to the nominator..."
                className="bg-white text-xs sm:text-sm"
                {...form.register("adminRemarks")}
              />
              {errors.adminRemarks && (
                <p className="text-xs text-destructive">
                  {errors.adminRemarks.message}
                </p>
              )}
            </div>

            <DialogFooter className="pt-1">
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={updateStatusMutation.isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="lg"
                disabled={updateStatusMutation.isPending}
                aria-busy={updateStatusMutation.isPending}
                className="gap-2 bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
              >
                {updateStatusMutation.isPending && (
                  <LuLoaderCircle className="size-4 animate-spin" />
                )}
                <span>
                  {updateStatusMutation.isPending
                    ? "Updating..."
                    : `Save as ${selectedDecision}`}
                </span>
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
