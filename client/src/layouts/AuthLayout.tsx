import type { ReactNode } from "react"
import { Link } from "react-router"
import { LuArrowLeft, LuArrowRight } from "react-icons/lu"
import { cn } from "cn"
import { AppLogo } from "@/components/common/AppLogo"

interface AuthLayoutProps {
  mode: "login" | "register"
  title: ReactNode
  subtitle: string
  children: ReactNode
}

export function AuthLayout({
  mode,
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  const isLogin = mode === "login"

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F9FAFB] p-3 sm:p-6">
      {/* Subtle Ambient Corner Orbs */}
      <div
        className="pointer-events-none absolute -top-44 -right-44 size-[560px] rounded-full bg-[#EDE9FE]/70 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-48 -left-44 size-[520px] rounded-full bg-[#FEF3C7]/60 blur-3xl"
        aria-hidden="true"
      />

      {/* Centered Split Auth Card */}
      <div
        className={cn(
          "relative z-10 flex w-full max-w-[980px] overflow-hidden rounded-[24px] border border-border/80 bg-white shadow-[0_28px_70px_-18px_rgba(20,5,41,0.14)] transition-shadow duration-300 sm:rounded-[28px] md:min-h-[600px]",
          isLogin ? "flex-col md:flex-row" : "flex-col md:flex-row-reverse"
        )}
      >
        {/* Royal Purple Accent Panel */}
        <aside className="relative hidden w-full flex-col justify-between overflow-hidden rounded-[26px] bg-gradient-to-br from-[#16072B] via-[#2B0F54] to-[#451784] p-8 text-white transition-all duration-300 md:flex md:w-[44%] lg:p-10">
          {/* Soft Decorative Shapes */}
          <div
            className="pointer-events-none absolute -top-20 -right-20 size-52 rounded-full bg-white/5"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full bg-white/5"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-1/2 -right-10 size-32 rounded-full bg-[#F59E0B]/10 blur-xl"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <AppLogo variant="dark" to="/" logoHeightClassName="h-10" />
          </div>

          <div
            key={`accent-${mode}`}
            className="animate-auth-accent relative z-10 my-auto space-y-5 py-6"
          >
            {isLogin ? (
              <>
                <h2 className="font-heading text-4xl leading-tight font-extrabold tracking-tight">
                  Hello,
                  <br />
                  <span className="font-serif font-medium italic tracking-normal text-[#F59E0B]">
                    Welcome!
                  </span>
                </h2>
                <p className="max-w-xs text-[15px] leading-[1.7] text-purple-100/80">
                  Don&apos;t have an account yet? Register now to browse award
                  categories and submit nominations.
                </p>
                <div className="pt-2">
                  <Link
                    to="/register"
                    className="group inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/15 active:translate-y-0 active:scale-[0.985]"
                  >
                    <span>Register</span>
                    <LuArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h2 className="font-heading text-4xl leading-tight font-extrabold tracking-tight">
                  Welcome
                  <br />
                  <span className="font-serif font-medium italic tracking-normal text-[#F59E0B]">
                    back!
                  </span>
                </h2>
                <p className="max-w-xs text-[15px] leading-[1.7] text-purple-100/80">
                  Already have an account? Sign in to access your dashboard and
                  track your nomination status.
                </p>
                <div className="pt-2">
                  <Link
                    to="/login"
                    className="group inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/15 active:translate-y-0 active:scale-[0.985]"
                  >
                    <LuArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    <span>Sign In</span>
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-5">
            <img
              src="/Golden Star Trophy with Laurel Wreath.png"
              alt=""
              aria-hidden="true"
              className="h-7 w-auto opacity-90"
            />
            <span className="text-xs font-medium text-purple-200/75">
              OCAI Awards 2026 &bull; Official Nomination Portal
            </span>
          </div>
        </aside>

        {/* Form Panel */}
        <main className="flex w-full flex-col justify-center p-5 sm:p-8 md:w-[56%] lg:p-11">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="group inline-flex items-center gap-2 text-xs font-semibold text-[#64748B] transition-colors hover:text-[#0F172A]"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-slate-100 transition-all duration-200 group-hover:bg-[#F3EEFD] group-hover:text-[#6D28D9]">
                <LuArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              </span>
              <span>Back to home</span>
            </Link>

            <div className="md:hidden">
              <AppLogo variant="light" to="/" />
            </div>
          </div>

          <div
            key={`panel-${mode}`}
            className={
              isLogin ? "animate-auth-panel-left" : "animate-auth-panel-right"
            }
          >
            <div className="mb-7 space-y-1.5">
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#0F172A]">
                {title}
              </h1>
              <p className="text-sm text-[#64748B]">{subtitle}</p>
            </div>

            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
