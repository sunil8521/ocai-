import { LuArrowRight, LuCheck, LuUsers } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ActiveBadge } from "@/components/common/StatusBadge"
import { AwardCategoryIcon } from "../lib/awardIcons"
import type { Award } from "@/types/award"

interface AwardCardProps {
  award: Award
  onViewDetails: (award: Award) => void
  onNominate?: (award: Award) => void
  isAlreadyNominated?: boolean
  quotaReached?: boolean
  showActiveStatus?: boolean
}

export function AwardCard({
  award,
  onViewDetails,
  onNominate,
  isAlreadyNominated = false,
  quotaReached = false,
  showActiveStatus = false,
}: AwardCardProps) {
  const disableNominate =
    !award.isActive || isAlreadyNominated || quotaReached

  return (
    <Card className="flex h-full flex-col justify-between border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
      <div>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              variant="secondary"
              className="rounded-full bg-[#F3EEFD] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]"
            >
              <AwardCategoryIcon
                track={award.track}
                title={award.title}
                className="size-3.5 text-[#6D28D9]"
              />
              {award.track}
            </Badge>
            {showActiveStatus && <ActiveBadge isActive={award.isActive} />}
          </div>
          <div className="mt-2.5 flex items-start gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-amber-200/70 bg-[#FEF6E7] text-[#D97706]">
              <AwardCategoryIcon
                track={award.track}
                title={award.title}
                className="size-4.5"
              />
            </div>
            <CardTitle className="font-heading text-base font-bold leading-snug text-foreground">
              {award.title}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="line-clamp-3 text-xs/relaxed text-muted-foreground">
            {award.description}
          </p>

          <div className="space-y-1.5 rounded-lg bg-[#F9FAFB] p-3 border border-border/70">
            <p className="text-[11px] font-semibold tracking-wide text-foreground uppercase">
              Key Eligibility Criteria
            </p>
            <ul className="space-y-1">
              {award.eligibilityCriteria.slice(0, 3).map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-1.5 text-xs text-muted-foreground"
                >
                  <LuCheck className="mt-0.5 size-3.5 shrink-0 text-[#6D28D9]" />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
              {award.eligibilityCriteria.length > 3 && (
                <li className="text-[11px] font-medium text-primary">
                  +{award.eligibilityCriteria.length - 3} more criteria
                </li>
              )}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <LuUsers className="size-3.5 text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">Ages:</span>
            {award.eligibleAgeGroups.slice(0, 3).map((group) => (
              <span
                key={group}
                className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground"
              >
                {group}
              </span>
            ))}
            {award.eligibleAgeGroups.length > 3 && (
              <span className="text-[10px] font-medium text-muted-foreground">
                +{award.eligibleAgeGroups.length - 3}
              </span>
            )}
          </div>
        </CardContent>
      </div>

      <CardFooter className="mt-4 flex flex-col gap-2 border-t border-border/70 pt-3 min-[380px]:flex-row min-[380px]:items-center">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-9 w-full text-xs font-semibold min-[380px]:w-auto min-[380px]:flex-1"
          onClick={() => onViewDetails(award)}
        >
          View Details
        </Button>

        {onNominate && (
          <Button
            type="button"
            size="lg"
            disabled={disableNominate}
            onClick={() => onNominate(award)}
            className="h-9 w-full gap-1.5 bg-[#6D28D9] text-xs font-semibold text-white hover:bg-[#5B21B6] min-[380px]:w-auto min-[380px]:flex-1"
          >
            <span>
              {isAlreadyNominated
                ? "Nominated"
                : quotaReached
                  ? "Limit Reached"
                  : "Nominate Now"}
            </span>
            {!disableNominate && <LuArrowRight className="size-3.5" />}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
