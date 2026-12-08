import { LuArrowRight, LuCheck, LuUsers } from "react-icons/lu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ActiveBadge } from "@/components/common/StatusBadge"
import { AwardCategoryIcon } from "../lib/awardIcons"
import type { Award } from "@/types/award"

interface AwardDetailDialogProps {
  award: Award | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onNominate?: (award: Award) => void
  isAlreadyNominated?: boolean
  quotaReached?: boolean
}

export function AwardDetailDialog({
  award,
  open,
  onOpenChange,
  onNominate,
  isAlreadyNominated = false,
  quotaReached = false,
}: AwardDetailDialogProps) {
  if (!award) {
    return null
  }

  const disableNominate =
    !award.isActive || isAlreadyNominated || quotaReached

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 pr-6">
            <Badge
              variant="secondary"
              className="rounded-full bg-[#F3EEFD] px-2.5 py-0.5 text-xs font-semibold text-[#6D28D9]"
            >
              <AwardCategoryIcon
                track={award.track}
                title={award.title}
                className="size-3.5 text-[#6D28D9]"
              />
              {award.track}
            </Badge>
            <ActiveBadge isActive={award.isActive} />
          </div>
          <DialogTitle className="font-heading text-lg font-bold text-foreground">
            {award.title}
          </DialogTitle>
          <DialogDescription className="text-xs/relaxed text-muted-foreground">
            {award.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2 rounded-lg border border-border bg-[#F9FAFB] p-3.5">
            <h4 className="font-heading text-xs font-bold tracking-wide text-foreground uppercase">
              Eligibility Criteria
            </h4>
            <ul className="space-y-2">
              {award.eligibilityCriteria.map((criterion, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-xs/relaxed text-foreground"
                >
                  <LuCheck className="mt-0.5 size-4 shrink-0 text-[#6D28D9]" />
                  <span>{criterion}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <LuUsers className="size-4 text-primary" />
              <span>Eligible Age Groups</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {award.eligibleAgeGroups.map((group) => (
                <Badge
                  key={group}
                  variant="outline"
                  className="rounded-md bg-white px-2.5 py-0.5 text-xs"
                >
                  {group} yrs
                </Badge>
              ))}
            </div>
          </div>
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
          {onNominate && (
            <Button
              type="button"
              size="lg"
              disabled={disableNominate}
              onClick={() => {
                onOpenChange(false)
                onNominate(award)
              }}
              className="gap-1.5 bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
            >
              <span>
                {isAlreadyNominated
                  ? "Already Nominated"
                  : quotaReached
                    ? "2-Category Limit Reached"
                    : "Nominate Now"}
              </span>
              {!disableNominate && <LuArrowRight className="size-4" />}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
