import { Link } from "react-router"
import {
  LuArrowRight,
  LuCalendarCheck,
  LuShieldCheck,
  LuTrophy,
  LuUsers,
} from "react-icons/lu"
import { Button } from "@/components/ui/button"

const valueHighlights = [
  {
    icon: LuTrophy,
    title: "Multiple Categories",
    subtitle: "Across diverse fields",
    tone: "purple" as const,
  },
  {
    icon: LuUsers,
    title: "Nominate Anyone",
    subtitle: "Yourself or someone else",
    tone: "gold" as const,
  },
  {
    icon: LuShieldCheck,
    title: "Fair & Transparent",
    subtitle: "Verified review process",
    tone: "purple" as const,
  },
  {
    icon: LuCalendarCheck,
    title: "OCAI Awards 2026",
    subtitle: "Nominations now open",
    tone: "gold" as const,
    live: true,
  },
]

interface HeroSectionProps {
  onNominate: () => void
}

export function HeroSection({ onNominate }: HeroSectionProps) {
  return (
    <>
      <section className="relative min-h-[540px] overflow-hidden bg-[#140529] bg-[radial-gradient(ellipse_at_25%_35%,_#3B1171_0%,_#1A0736_52%,_#0E031D_100%)] pt-28 pb-24 text-white sm:min-h-[620px] sm:pt-32 sm:pb-32 lg:min-h-[690px] lg:pt-36 lg:pb-36">
        {/* Right-anchored & height-bounded artwork so trophy stays crisp and uncropped */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 flex w-full items-center justify-end overflow-hidden pt-20 pb-14 lg:pt-24 lg:pb-16"
          aria-hidden="true"
        >
          <div className="relative h-full w-full max-w-[1080px] pr-2 sm:pr-6 lg:pr-10">
            <img
              src="/Silky Purple Waves with Golden Sparkles-2.png"
              alt=""
              className="h-full w-full object-contain object-right opacity-45 select-none [mask-image:linear-gradient(to_right,transparent_0%,black_28%,black_96%,transparent_100%),linear-gradient(to_bottom,transparent_0%,black_10%,black_92%,transparent_100%)] [mask-composite:intersect] sm:opacity-70 lg:opacity-95"
            />
          </div>
        </div>

        {/* Left readability scrim */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#120424]/92 via-[#180631]/70 to-transparent lg:from-[#120424]/85 lg:via-[#180631]/25 lg:to-transparent"
          aria-hidden="true"
        />

        {/* Hero Content */}
        <div className="relative z-10 mx-auto grid max-w-7xl items-center px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="min-w-0 space-y-6 sm:space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#2A104F]/80 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.2em] text-purple-100 uppercase backdrop-blur-xs sm:px-4 sm:text-xs">
              <span className="size-2 rounded-full bg-[#F59E0B]" aria-hidden="true" />
              OCAI AWARDS 2026
            </div>

            <h1 className="font-heading text-[34px] leading-[1.12] font-extrabold tracking-[-0.03em] sm:text-5xl lg:text-[62px]">
              Recognizing <br />
              Outstanding{" "}
              <span className="font-serif font-medium italic tracking-normal text-[#F59E0B]">
                Talent
              </span>
            </h1>

            <p className="max-w-xl text-base leading-[1.7] text-purple-100/90 sm:text-lg lg:text-[19px]">
              Nominate yourself or someone inspiring for the{" "}
              <span className="font-serif text-lg italic text-white sm:text-xl">
                OCAI Awards 2026
              </span>
              . Celebrate{" "}
              <span className="font-serif text-lg italic text-purple-50 sm:text-xl">
                excellence, creativity and impact
              </span>{" "}
              across diverse categories.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Button
                type="button"
                size="lg"
                onClick={onNominate}
                className="h-12 w-full gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-7 text-[15px] font-bold text-[#0F172A] shadow-lg shadow-[#F59E0B]/25 transition hover:brightness-105 sm:w-auto"
              >
                <span>Nominate Now</span>
                <LuArrowRight className="size-4" />
              </Button>

              <Button
                nativeButton={false}
                render={<Link to="/awards" />}
                variant="outline"
                size="lg"
                className="h-12 w-full rounded-full border-white/25 bg-[#1B0933]/65 px-7 text-[15px] font-semibold text-white backdrop-blur-xs transition hover:bg-white/15 hover:text-white sm:w-auto"
              >
                Explore Awards
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Value Highlights Bar */}
      <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 sm:-mt-14 sm:px-6 lg:px-10">
        <div className="rounded-[24px] border border-purple-200/70 bg-white/95 p-4 shadow-[0_20px_50px_-14px_rgba(20,5,41,0.16)] backdrop-blur-md sm:px-7 sm:py-6">
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-border/80">
            {valueHighlights.map(({ icon: Icon, title, subtitle, tone, live }) => (
              <div
                key={title}
                className="flex items-center gap-3.5 lg:px-6 lg:first:pl-1 lg:last:pr-1"
              >
                <div
                  className={
                    tone === "purple"
                      ? "flex size-11 shrink-0 items-center justify-center rounded-2xl border border-purple-200/80 bg-[#F3EEFD] text-[#6D28D9] sm:size-12"
                      : "flex size-11 shrink-0 items-center justify-center rounded-2xl border border-amber-200/80 bg-[#FEF6E7] text-[#B45309] sm:size-12"
                  }
                >
                  <Icon className="size-5 sm:size-5.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-heading text-sm font-bold leading-snug text-[#0F172A] sm:text-[15px]">
                      {title}
                    </p>
                    {live && (
                      <span
                        className="inline-flex size-2 shrink-0 rounded-full bg-emerald-500 ring-2 ring-emerald-500/25"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-xs leading-snug text-[#64748B] sm:text-[13px]">
                    {subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
