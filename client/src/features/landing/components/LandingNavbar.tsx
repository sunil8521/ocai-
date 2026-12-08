import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router"
import { LuMenu } from "react-icons/lu"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { AppLogo } from "@/components/common/AppLogo"
import { useAuthStore } from "@/store/authStore"
import { useLogoutMutation } from "@/features/auth/hooks/useAuthMutations"

const navLinks = [
  { href: "/#home", sectionId: "#home", label: "Home" },
  { href: "/#awards", sectionId: "#awards", label: "Awards" },
  { href: "/#how-it-works", sectionId: "#how-it-works", label: "How it Works" },
  { href: "/#about", sectionId: "#about", label: "About" },
  { href: "/#contact", sectionId: "#contact", label: "Contact" },
]

export function LandingNavbar() {
  const location = useLocation()
  const isHomePage = location.pathname === "/"

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeHref, setActiveHref] = useState("#home")

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40)

      if (!isHomePage) return

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80
      if (atBottom) {
        setActiveHref("#contact")
        return
      }

      for (let i = navLinks.length - 1; i >= 0; i--) {
        const el = document.querySelector(navLinks[i].sectionId)
        if (el && el.getBoundingClientRect().top <= 180) {
          setActiveHref(navLinks[i].sectionId)
          break
        }
      }
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [isHomePage])

  const user = useAuthStore((state) => state.user)
  const logoutMutation = useLogoutMutation()

  const isAuthenticated = Boolean(user)
  const portalPath =
    user?.role === "admin" ? "/admin/dashboard" : "/dashboard"

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        isScrolled
          ? "h-20 border-b border-white/10 bg-[#140529]/90 shadow-lg backdrop-blur-md"
          : "h-24 border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-12">
        <AppLogo variant="dark" to="/" logoHeightClassName="h-11 sm:h-12" />

        <nav className="hidden items-center gap-9 lg:flex">
          {navLinks.map((item) => {
            const isActive = isHomePage && activeHref === item.sectionId
            return (
              <a
                key={item.href}
                href={isHomePage ? item.sectionId : item.href}
                onClick={() => {
                  if (isHomePage) setActiveHref(item.sectionId)
                }}
                className={cn(
                  "group relative py-1 text-[15px] font-semibold tracking-wide transition-colors duration-300",
                  isActive
                    ? "text-white"
                    : "text-purple-100/80 hover:text-white"
                )}
              >
                <span>{item.label}</span>
                <span
                  className={cn(
                    "absolute -bottom-1 left-0 h-0.5 rounded-full bg-[#F59E0B] transition-all duration-300",
                    isActive ? "w-full" : "w-0 group-hover:w-full"
                  )}
                />
              </a>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3.5 lg:flex">
          {isAuthenticated ? (
            <>
              <Button
                nativeButton={false}
                render={<Link to={portalPath} />}
                size="lg"
                className="h-10 rounded-full bg-[#F59E0B] px-6 text-sm font-bold text-[#0F172A] transition hover:bg-[#FBBF24]"
              >
                Open Dashboard
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={logoutMutation.isPending}
                onClick={() => logoutMutation.mutate()}
                className="h-10 rounded-full border-white/25 bg-[#1B0933]/50 px-5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/15 hover:text-white"
              >
                Log Out
              </Button>
            </>
          ) : (
            <>
              <Button
                nativeButton={false}
                render={<Link to="/login" />}
                variant="outline"
                size="lg"
                className="h-10 rounded-full border-white/25 bg-[#1B0933]/50 px-6 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/15 hover:text-white"
              >
                Log In
              </Button>
              <Button
                nativeButton={false}
                render={<Link to="/register" />}
                size="lg"
                className="h-10 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0F172A] shadow-sm transition hover:brightness-105"
              >
                Register
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20 lg:hidden"
                aria-label="Open navigation menu"
              />
            }
          >
            <LuMenu className="size-5" />
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-[82vw] max-w-72 border-l border-white/10 bg-[#1B0933] text-white"
          >
            <div className="flex flex-col gap-6 px-6 pt-8 pb-6">
              <AppLogo variant="dark" to="/" />
              <nav className="flex flex-col gap-2">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={isHomePage ? item.sectionId : item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-base font-medium text-purple-100 hover:bg-white/10 hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="flex flex-col gap-2.5 border-t border-white/10 pt-5">
                {isAuthenticated ? (
                  <Button
                    nativeButton={false}
                    render={<Link to={portalPath} />}
                    size="lg"
                    onClick={() => setMobileMenuOpen(false)}
                    className="h-11 rounded-full bg-[#F59E0B] text-sm font-bold text-[#0F172A] hover:bg-[#FBBF24]"
                  >
                    Open Dashboard
                  </Button>
                ) : (
                  <>
                    <Button
                      nativeButton={false}
                      render={<Link to="/login" />}
                      variant="outline"
                      size="lg"
                      onClick={() => setMobileMenuOpen(false)}
                      className="h-11 rounded-full border-white/25 bg-white/5 text-sm font-semibold text-white hover:bg-white/15"
                    >
                      Log In
                    </Button>
                    <Button
                      nativeButton={false}
                      render={<Link to="/register" />}
                      size="lg"
                      onClick={() => setMobileMenuOpen(false)}
                      className="h-11 rounded-full bg-[#F59E0B] text-sm font-bold text-[#0F172A] hover:bg-[#FBBF24]"
                    >
                      Register
                    </Button>
                  </>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
