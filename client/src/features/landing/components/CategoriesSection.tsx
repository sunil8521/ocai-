import { Link } from "react-router"
import { LuArrowRight } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState, ErrorState } from "@/components/common/StateFeedback"
import { AwardCategoryIcon } from "@/features/awards/lib/awardIcons"
import { extractApiErrorMessage } from "@/lib/formatters"
import type { Award } from "@/types/award"
import type { UseQueryResult } from "@tanstack/react-query"
import type { AwardListResult } from "@/features/awards/api/awardsApi"

interface CategoriesSectionProps {
  awardsQuery: UseQueryResult<AwardListResult, Error>
  onSelectAward: (award: Award) => void
}

export function CategoriesSection({
  awardsQuery,
  onSelectAward,
}: CategoriesSectionProps) {
  return (
    <section
      id="awards"
      className="relative overflow-hidden bg-[#F9FAFB] py-16 sm:py-20 lg:py-28"
    >
      {/* Subtle Lavender Corner Glows */}
      <div
        className="pointer-events-none absolute -top-16 -left-16 size-72 rounded-full bg-[#EDE9FE]/70 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-0 -right-16 size-72 rounded-full bg-[#EDE9FE]/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#6D28D9]/50" />
            <span className="text-xs font-bold tracking-[0.25em] text-[#6D28D9] uppercase">
              Award Categories
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#6D28D9]/50" />
          </div>
          <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl">
            Explore Award{" "}
            <span className="font-serif font-medium italic tracking-normal text-[#6D28D9]">
              Categories
            </span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#F59E0B]" />
          <p className="mt-4 text-base leading-[1.7] text-[#64748B] sm:text-lg">
            Recognizing{" "}
            <span className="font-serif text-lg italic text-[#0F172A] sm:text-xl">
              excellence across multiple domains
            </span>
            . Find the right category and make a nomination.
          </p>
        </div>

        <div className="mt-14">
          {awardsQuery.isPending ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-[24px] border border-border bg-white p-7"
                >
                  <Skeleton className="mb-5 size-14 rounded-2xl" />
                  <Skeleton className="mb-2.5 h-6 w-3/4" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          ) : awardsQuery.isError ? (
            <ErrorState
              title="Award categories could not be loaded"
              message={extractApiErrorMessage(awardsQuery.error)}
              onRetry={() => awardsQuery.refetch()}
            />
          ) : awardsQuery.data && awardsQuery.data.awards.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-6">
              {awardsQuery.data.awards.map((award, index) => {
                const isLavender = index % 2 === 0
                return (
                  <div
                    key={award.id}
                    className={
                      isLavender
                        ? "group relative flex w-full flex-col justify-between overflow-hidden rounded-[24px] border border-[#E9DDFB] bg-[#F5F2FF] p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#6D28D9]/40 hover:shadow-lg sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]"
                        : "group relative flex w-full flex-col justify-between overflow-hidden rounded-[24px] border border-[#FCE6C2] bg-[#FEF7EA] p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F59E0B]/50 hover:shadow-lg sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]"
                    }
                  >
                    <div
                      className={
                        isLavender
                          ? "pointer-events-none absolute -right-6 -bottom-8 size-32 rounded-full bg-[#E3D8FC]/70"
                          : "pointer-events-none absolute -right-6 -bottom-8 size-32 rounded-full bg-[#FBE5BE]/70"
                      }
                      aria-hidden="true"
                    />

                    <div className="relative z-10">
                      <div
                        className={
                          isLavender
                            ? "mb-6 inline-flex size-14 items-center justify-center rounded-2xl bg-[#EAE2FE] text-[#6D28D9] transition-transform duration-300 group-hover:scale-105"
                            : "mb-6 inline-flex size-14 items-center justify-center rounded-2xl bg-[#FDEBC8] text-[#B45309] transition-transform duration-300 group-hover:scale-105"
                        }
                      >
                        <AwardCategoryIcon
                          track={award.track}
                          title={award.title}
                          className="size-6.5"
                        />
                      </div>
                      <h3 className="font-heading text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
                        {award.title}
                      </h3>
                      <p className="mt-2.5 line-clamp-3 text-sm leading-[1.7] text-[#64748B]">
                        {award.description}
                      </p>
                    </div>

                    <div className="relative z-10 mt-6 flex items-center justify-between pt-2">
                      <span className="text-xs font-semibold text-[#64748B]">
                        {award.track}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectAward(award)}
                        aria-label={`Inspect ${award.title}`}
                        className="inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-white text-[#6D28D9] shadow-xs transition group-hover:border-[#6D28D9] group-hover:bg-[#6D28D9] group-hover:text-white"
                      >
                        <LuArrowRight className="size-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <EmptyState
              title="No active award categories yet"
              description="Active award categories added by administrators will appear here dynamically."
              action={
                <Button
                  nativeButton={false}
                  render={<Link to="/awards" />}
                  variant="outline"
                  size="lg"
                >
                  Open Award Directory
                </Button>
              }
            />
          )}
        </div>

        <div className="mt-12 text-center">
          <Button
            nativeButton={false}
            render={<Link to="/awards" />}
            variant="outline"
            size="lg"
            className="h-12 gap-2 rounded-full border-[#6D28D9]/45 bg-white px-8 text-[15px] font-bold text-[#6D28D9] shadow-2xs transition hover:bg-[#F3EEFD]"
          >
            <span>View All Categories</span>
            <LuArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
