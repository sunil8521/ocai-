import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link } from "react-router"
import {
  LuArrowRight,
  LuCheck,
  LuMail,
  LuMapPin,
  LuPhone,
} from "react-icons/lu"
import {
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AppLogo } from "@/components/common/AppLogo"

interface CtaAndFooterSectionProps {
  onNominate: () => void
}

const ctaAssurances = [
  "Up to 2 distinct categories per account",
  "Guardian verification for ages 8–17",
  "Automatic OCAI-2026 tracking ID",
]

const quickLinks = [
  { label: "Home", href: "#home" },
  { label: "Awards", href: "#awards" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
]

const categoryLinks = [
  { label: "Young Innovator", to: "/awards?search=Young+Innovator" },
  { label: "Community Leader", to: "/awards?search=Community+Leader" },
  { label: "Arts & Culture", to: "/awards?track=Arts+%26+Culture" },
  {
    label: "Technology & Innovation",
    to: "/awards?track=Technology+%26+Innovation",
  },
  { label: "View All Categories", to: "/awards" },
]

const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address")
    .email("Please enter a valid email address"),
})

type NewsletterFormValues = z.infer<typeof newsletterSchema>

const supportLinks = [
  { label: "Browse Awards", to: "/awards" },
  { label: "Customer Portal", to: "/dashboard" },
  { label: "My Nominations", to: "/my-nominations" },
  { label: "Sign In", to: "/login" },
  { label: "Register Account", to: "/register" },
]

export function CtaAndFooterSection({ onNominate }: CtaAndFooterSectionProps) {
  const newsletterForm = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  })

  const handleSubscribe = newsletterForm.handleSubmit((values) => {
    toast.success(`Subscribed ${values.email} for OCAI Awards 2026 updates`)
    newsletterForm.reset()
  })

  return (
    <>
      {/* Redesigned Image-Free Showcase CTA Section */}
      <section className="relative overflow-hidden bg-[#F9FAFB] py-14 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-[26px] border border-purple-400/20 bg-gradient-to-br from-[#150629] via-[#280D50] to-[#43187F] px-5 py-12 text-center text-white shadow-[0_30px_80px_-20px_rgba(21,6,41,0.5)] sm:rounded-[32px] sm:px-12 sm:py-14 lg:py-20">
            {/* Subtle Architectural Grid & Ambient Glows (No Image) */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
              }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-24 left-1/4 size-80 rounded-full bg-[#A855F7]/25 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-12 -bottom-24 size-80 rounded-full bg-[#F59E0B]/20 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 mx-auto max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/15 px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-[#FCD34D] uppercase backdrop-blur-xs">
                <span className="size-2 rounded-full bg-[#F59E0B]" aria-hidden="true" />
                Nominations Open
              </div>

              <h2 className="mt-6 font-heading text-3xl leading-[1.12] font-extrabold tracking-tight sm:text-5xl lg:text-[54px]">
                Be Part of the{" "}
                <span className="font-serif font-medium italic tracking-normal text-[#F59E0B]">
                  OCAI Awards 2026
                </span>
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-[1.7] text-purple-100/85 sm:text-lg">
                Nominate yourself or someone inspiring. Celebrate{" "}
                <span className="font-serif text-lg italic text-white sm:text-xl">
                  talent, innovation and positive change
                </span>{" "}
                with transparent committee evaluation.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
                <Button
                  type="button"
                  size="lg"
                  onClick={onNominate}
                  className="h-12 w-full gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-8 text-[15px] font-bold text-[#0F172A] shadow-lg shadow-[#F59E0B]/25 transition hover:-translate-y-0.5 hover:brightness-105 sm:w-auto"
                >
                  <span>Start Your Nomination</span>
                  <LuArrowRight className="size-4" />
                </Button>

                <Button
                  nativeButton={false}
                  render={<Link to="/awards" />}
                  variant="outline"
                  size="lg"
                  className="h-12 w-full rounded-full border-white/30 bg-white/10 px-8 text-[15px] font-semibold text-white backdrop-blur-xs transition hover:-translate-y-0.5 hover:bg-white/20 hover:text-white sm:w-auto"
                >
                  View Award Categories
                </Button>
              </div>

              {/* Clean Glass Rule Strip */}
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 border-t border-white/15 pt-7 text-xs font-medium text-purple-100/85 sm:text-sm">
                {ctaAssurances.map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-[#F59E0B]/20 text-[#FCD34D]">
                      <LuCheck className="size-3.5" />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Redesigned Footer */}
      <footer
        id="contact"
        className="border-t border-white/10 bg-[#120624] pt-16 pb-8 text-purple-100"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-10 lg:grid-cols-12">
            {/* Brand + Contact + Socials */}
            <div className="col-span-2 space-y-5 sm:col-span-1 lg:col-span-4">
              <AppLogo variant="dark" to="/" logoHeightClassName="h-11" />
              <p className="max-w-sm text-sm leading-[1.7] text-purple-200/75">
                A prestigious platform to recognize talent, innovation and
                impactful contributions across diverse fields.
              </p>

              <div className="space-y-2.5 text-sm text-purple-200/80">
                <div className="flex items-center gap-2.5">
                  <LuMail className="size-4 shrink-0 text-[#F59E0B]" />
                  <span className="min-w-0 break-all">
                    nominations@ocaiawards2026.example
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <LuPhone className="size-4 text-[#F59E0B]" />
                  <span>+91 90000 00000</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <LuMapPin className="size-4 text-[#F59E0B]" />
                  <span>IdiaOne Events Campus, Bengaluru</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                {[
                  { Icon: FaLinkedinIn, label: "LinkedIn" },
                  { Icon: FaInstagram, label: "Instagram" },
                  { Icon: FaYoutube, label: "YouTube" },
                  { Icon: FaXTwitter, label: "X" },
                ].map(({ Icon, label }) => (
                  <a
                    key={label}
                    href="#contact"
                    aria-label={label}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-purple-100 transition hover:-translate-y-0.5 hover:border-[#F59E0B]/60 hover:bg-white/10 hover:text-[#F59E0B]"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="min-w-0 space-y-4 lg:col-span-2">
              <h4 className="font-heading text-xs font-bold tracking-[0.2em] text-white uppercase">
                Quick Links
              </h4>
              <ul className="space-y-3">
                {quickLinks.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="group inline-flex items-center text-sm text-purple-200/75 transition-colors hover:text-white"
                    >
                      <span className="relative">
                        {item.label}
                        <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#F59E0B] transition-all duration-300 group-hover:w-full" />
                      </span>
                      <LuArrowRight className="ml-1.5 size-3 -translate-x-1.5 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div className="min-w-0 space-y-4 lg:col-span-2">
              <h4 className="font-heading text-xs font-bold tracking-[0.2em] text-white uppercase">
                Categories
              </h4>
              <ul className="space-y-3">
                {categoryLinks.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center text-sm text-purple-200/75 transition-colors hover:text-white"
                    >
                      <span className="relative">
                        {item.label}
                        <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#F59E0B] transition-all duration-300 group-hover:w-full" />
                      </span>
                      <LuArrowRight className="ml-1.5 size-3 -translate-x-1.5 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter & Portal Support */}
            <div className="col-span-2 space-y-6 sm:col-span-1 lg:col-span-4">
              <div className="space-y-3">
                <h4 className="font-heading text-xs font-bold tracking-[0.2em] text-white uppercase">
                  Stay Updated
                </h4>
                <p className="text-sm leading-[1.7] text-purple-200/75">
                  Get the latest updates on nominations, deadlines and award
                  announcements.
                </p>
                <form onSubmit={handleSubscribe} className="space-y-1.5" noValidate>
                  <div className="flex items-center overflow-hidden rounded-full border border-white/20 bg-white/5 p-1 focus-within:border-[#F59E0B]">
                    <div className="relative flex-1">
                      <LuMail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-purple-200/60" />
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        aria-label="Email address for updates"
                        className="h-9 border-0 bg-transparent pl-10 text-sm text-white placeholder:text-purple-200/50 focus-visible:ring-0"
                        {...newsletterForm.register("email")}
                      />
                    </div>
                    <button
                      type="submit"
                      aria-label="Subscribe for updates"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-[#0F172A] transition hover:bg-[#FBBF24]"
                    >
                      <LuArrowRight className="size-4" />
                    </button>
                  </div>
                  {newsletterForm.formState.errors.email && (
                    <p className="px-3 text-xs text-amber-300">
                      {newsletterForm.formState.errors.email.message}
                    </p>
                  )}
                </form>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-5">
                <h4 className="font-heading text-xs font-bold tracking-[0.2em] text-white uppercase">
                  Portal &amp; Support
                </h4>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {supportLinks.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="text-sm text-purple-200/75 transition-colors hover:text-[#F59E0B]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-xs text-purple-200/65 sm:flex-row sm:text-left">
            <p>
              &copy; {new Date().getFullYear()} OCAI Awards 2026. All rights
              reserved. Fictional sample portal.
            </p>
            <div className="flex items-center gap-2">
              <img
                src="/Golden Star Trophy with Laurel Wreath.png"
                alt=""
                aria-hidden="true"
                className="h-6 w-auto opacity-90"
              />
              <span className="font-heading text-xs font-semibold text-[#F59E0B]">
                OCAI Awards 2026
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
