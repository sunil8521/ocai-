import { Fragment } from "react"
import {
  LuArrowRight,
  LuBadgeCheck,
  LuChevronRight,
  LuFilePenLine,
  LuTrophy,
  LuUserPlus,
} from "react-icons/lu"
import { Button } from "@/components/ui/button"

const processSteps = [
  {
    number: "01",
    title: "Register / Log In",
    description: "Create an account or log in to get started.",
    icon: LuUserPlus,
    tone: "lavender" as const,
  },
  {
    number: "02",
    title: "Choose a Category",
    description: "Explore award categories and select the right one.",
    icon: LuTrophy,
    tone: "cream" as const,
  },
  {
    number: "03",
    title: "Submit Nomination",
    description: "Fill in the nominee details and required information.",
    icon: LuFilePenLine,
    tone: "lavender" as const,
  },
  {
    number: "04",
    title: "Track Your Nomination",
    description: "View the status and updates from your dashboard.",
    icon: LuBadgeCheck,
    tone: "cream" as const,
  },
]

interface HowItWorksSectionProps {
  onNominate: () => void
}

export function HowItWorksSection({ onNominate }: HowItWorksSectionProps) {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden border-t border-border/70 bg-white py-16 sm:py-20 lg:py-28"
    >
      {/* Soft Lavender Bottom Glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#EDE9FE]/55 via-[#F5F2FF]/25 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#6D28D9]/50" />
            <span className="text-xs font-bold tracking-[0.25em] text-[#6D28D9] uppercase">
              How It Works
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#6D28D9]/50" />
          </div>
          <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl">
            A{" "}
            <span className="font-serif font-medium italic tracking-normal text-[#6D28D9]">
              Simple
            </span>{" "}
            Nomination Process
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#F59E0B]" />
          <p className="mt-4 text-base leading-[1.7] text-[#64748B] sm:text-lg">
            Nominate in just a few easy steps and be part of the{" "}
            <span className="font-serif text-lg italic text-[#0F172A] sm:text-xl">
              OCAI Awards 2026
            </span>
            .
          </p>
        </div>

        {/* 4-Step Flow with Chevron Connectors */}
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch lg:gap-2.5">
          {processSteps.map((step, index) => {
            const Icon = step.icon
            const isLavender = step.tone === "lavender"
            return (
              <Fragment key={step.number}>
                <div
                  className={
                    isLavender
                      ? "group flex h-full flex-col justify-between rounded-[24px] border border-[#E9DDFB] bg-[#F5F2FF] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-7"
                      : "group flex h-full flex-col justify-between rounded-[24px] border border-[#FCE6C2] bg-[#FEF7EA] p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:p-7"
                  }
                >
                  <div>
                    <div className="mb-6 flex items-center justify-between">
                      <div
                        className={
                          isLavender
                            ? "inline-flex size-14 items-center justify-center rounded-2xl bg-[#EAE2FE] text-[#6D28D9] transition-transform duration-300 group-hover:scale-105"
                            : "inline-flex size-14 items-center justify-center rounded-2xl bg-[#FDEBC8] text-[#B45309] transition-transform duration-300 group-hover:scale-105"
                        }
                      >
                        <Icon className="size-6.5" />
                      </div>
                      <span className="font-heading text-2xl font-extrabold text-[#0F172A]/12">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-bold tracking-tight text-[#0F172A]">
                      {index + 1}. {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.7] text-[#64748B]">
                      {step.description}
                    </p>
                  </div>
                </div>

                {index < processSteps.length - 1 && (
                  <div
                    className="hidden items-center justify-center lg:flex"
                    aria-hidden="true"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-white text-[#6D28D9] shadow-xs">
                      <LuChevronRight className="size-4.5" />
                    </span>
                  </div>
                )}
              </Fragment>
            )
          })}
        </div>

        <div className="mt-12 text-center">
          <Button
            type="button"
            size="lg"
            onClick={onNominate}
            className="h-12 gap-2 rounded-full bg-[#6D28D9] px-8 text-[15px] font-bold text-white shadow-lg shadow-[#6D28D9]/20 transition hover:bg-[#5B21B6]"
          >
            <span>Nominate Now</span>
            <LuArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
