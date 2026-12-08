import { LuAward, LuScale, LuSprout, LuUsers } from "react-icons/lu"

const benefits = [
  {
    step: "01",
    title: "Credible & Recognized",
    description:
      "A trusted platform that celebrates genuine talent and meaningful contributions across every discipline.",
    icon: LuAward,
    tone: "lavender" as const,
  },
  {
    step: "02",
    title: "Diverse Categories",
    description:
      "Opportunities spanning innovation, community leadership, arts & culture, technology, and youth.",
    icon: LuUsers,
    tone: "cream" as const,
  },
  {
    step: "03",
    title: "Transparent Evaluation",
    description:
      "A fair, structured, and unbiased selection process with committee review remarks and live tracking.",
    icon: LuScale,
    tone: "cream" as const,
  },
  {
    step: "04",
    title: "Create Real Impact",
    description:
      "Honoring individuals whose work inspires communities and drives positive, lasting change.",
    icon: LuSprout,
    tone: "lavender" as const,
  },
]

export function WhyOcaiSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-border/70 bg-[#F9FAFB] py-16 sm:py-20 lg:py-28"
    >
      <div
        className="pointer-events-none absolute -top-20 right-0 size-80 rounded-full bg-[#EDE9FE]/55 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-0 size-80 rounded-full bg-[#FEF3C7]/45 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section Header with Supriya-style Playfair Display italic accent */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#6D28D9]/50" />
            <span className="text-xs font-bold tracking-[0.25em] text-[#6D28D9] uppercase">
              Why OCAI Awards?
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#6D28D9]/50" />
          </div>
          <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl">
            A Prestigious Platform for{" "}
            <span className="font-serif font-medium italic tracking-normal text-[#6D28D9]">
              Real Impact
            </span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#F59E0B]" />
          <p className="mt-4 text-base leading-[1.7] text-[#64748B] sm:text-lg">
            More than an award &mdash; it&apos;s a celebration of{" "}
            <span className="font-serif text-lg italic text-[#0F172A] sm:text-xl">
              talent, innovation and positive change
            </span>{" "}
            in society.
          </p>
        </div>

        {/* Clean Wide 2x2 Architectural Cards (No Left Box, No Trophy) */}
        <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
          {benefits.map((item) => {
            const Icon = item.icon
            const isLavender = item.tone === "lavender"
            return (
              <div
                key={item.title}
                className="group relative flex items-start gap-4 overflow-hidden rounded-[24px] border border-border/90 bg-white/90 p-5 shadow-[0_6px_30px_rgba(15,23,42,0.04)] backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#6D28D9]/35 hover:shadow-xl sm:gap-5 sm:p-7 lg:p-8"
              >
                <div
                  className={
                    isLavender
                      ? "absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#6D28D9] to-[#A855F7]"
                      : "absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#F59E0B] to-[#FBBF24]"
                  }
                  aria-hidden="true"
                />

                <div
                  className={
                    isLavender
                      ? "flex size-12 shrink-0 items-center justify-center rounded-2xl border border-purple-200/70 bg-[#F3EEFD] text-[#6D28D9] transition-transform duration-300 group-hover:scale-105 sm:size-14"
                      : "flex size-12 shrink-0 items-center justify-center rounded-2xl border border-amber-200/70 bg-[#FEF6E7] text-[#B45309] transition-transform duration-300 group-hover:scale-105 sm:size-14"
                  }
                >
                  <Icon className="size-5.5 sm:size-6.5" />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
                      {item.title}
                    </h3>
                    <span className="font-heading text-xl font-extrabold text-slate-200 transition-colors group-hover:text-purple-200">
                      {item.step}
                    </span>
                  </div>
                  <p className="text-sm leading-[1.7] text-[#64748B] sm:text-[15px]">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
