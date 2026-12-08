import { Link } from "react-router"
import { LuAward } from "react-icons/lu"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MAX_AWARD_CATEGORIES } from "@/lib/constants"

interface NominationQuotaBannerProps {
  usedCategories: number
  maxCategories?: number
  showCta?: boolean
}

export function NominationQuotaBanner({
  usedCategories,
  maxCategories = MAX_AWARD_CATEGORIES,
  showCta = true,
}: NominationQuotaBannerProps) {
  const remaining = Math.max(maxCategories - usedCategories, 0)
  const progressPct = Math.min(
    Math.round((usedCategories / maxCategories) * 100),
    100
  )

  return (
    <Card className="border border-border bg-white shadow-xs">
      <CardContent className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3EEFD] text-[#6D28D9]">
            <LuAward className="size-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-sm font-bold text-foreground">
                Category Nomination Allowance: {usedCategories} of{" "}
                {maxCategories} used
              </h2>
              {remaining === 0 ? (
                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  All slots submitted
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-purple-200 bg-[#F3EEFD] px-2 py-0.5 text-[11px] font-semibold text-[#6D28D9]">
                  {remaining} {remaining === 1 ? "category" : "categories"} remaining
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Registered members may submit nominations across a maximum of{" "}
              {maxCategories} distinct award categories.
            </p>
            <div className="mt-1.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {showCta && remaining > 0 && (
          <Button
            nativeButton={false}
            render={<Link to="/nominate" />}
            size="lg"
            className="h-9 shrink-0 bg-[#6D28D9] px-4 text-xs font-semibold text-white hover:bg-[#5B21B6]"
          >
            Submit Nomination
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
