import { Link, NavLink, Outlet } from "react-router"
import {
  LuLayoutDashboard,
  LuAward,
  LuFileText,
  LuCirclePlus,
  LuLoaderCircle,
  LuLogOut,
  LuMenu,
} from "react-icons/lu"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { AppLogo } from "@/components/common/AppLogo"
import { useAuthStore } from "@/store/authStore"
import { useUiStore } from "@/store/uiStore"
import { useLogoutMutation } from "@/features/auth/hooks/useAuthMutations"
import { getInitials } from "@/lib/formatters"

const customerNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LuLayoutDashboard },
  { to: "/awards", label: "Browse Awards", icon: LuAward },
  { to: "/my-nominations", label: "My Nominations", icon: LuFileText },
  { to: "/nominate", label: "Nominate Now", icon: LuCirclePlus },
]

function CustomerSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const user = useAuthStore((state) => state.user)
  const logoutMutation = useLogoutMutation()

  return (
    <div className="flex h-full flex-col bg-[#1D0B3B] text-white">
      <div className="flex h-16 items-center border-b border-white/10 px-5">
        <AppLogo variant="dark" subtitle="OCAI Awards" to="/dashboard" />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {customerNavItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[#6D28D9] text-white shadow-sm"
                  : "text-purple-100/75 hover:bg-white/10 hover:text-white"
              )
            }
          >
            <Icon className="size-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        {user && (
          <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#A855F7] to-[#6D28D9] text-xs font-bold text-white ring-2 ring-[#F59E0B]/40">
              {getInitials(user.fullName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {user.fullName}
              </p>
              <p className="truncate text-[11px] text-purple-200/75">
                {user.email}
              </p>
            </div>
          </div>
        )}

        <Button
          type="button"
          variant="ghost"
          size="lg"
          disabled={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
          className="w-full justify-start gap-3 px-3.5 text-sm text-purple-100/80 hover:bg-white/10 hover:text-white"
        >
          {logoutMutation.isPending ? (
            <LuLoaderCircle className="size-4 shrink-0 animate-spin" />
          ) : (
            <LuLogOut className="size-4 shrink-0" />
          )}
          <span>{logoutMutation.isPending ? "Signing out..." : "Logout"}</span>
        </Button>
      </div>
    </div>
  )
}

export function CustomerLayout() {
  const mobileNavOpen = useUiStore((state) => state.mobileNavOpen)
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen)

  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
        <div className="sticky top-0 h-screen">
          <CustomerSidebarContent />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-white/95 px-3 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-lg"
                    className="shrink-0 lg:hidden"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <LuMenu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[82vw] max-w-68 border-0 p-0">
                <CustomerSidebarContent
                  onNavigate={() => setMobileNavOpen(false)}
                />
              </SheetContent>
            </Sheet>

            <div className="min-w-0 lg:hidden">
              <AppLogo variant="light" subtitle="OCAI Awards" to="/dashboard" />
            </div>
            <span className="hidden text-xs font-medium text-muted-foreground lg:inline-block">
              OCAI Awards 2026 — Customer Nomination Portal
            </span>
          </div>

          <Button
            nativeButton={false}
            render={<Link to="/nominate" />}
            size="lg"
            className="h-9 shrink-0 gap-1.5 bg-[#6D28D9] px-3 text-xs font-semibold text-white hover:bg-[#5B21B6] sm:px-3.5"
          >
            <LuCirclePlus className="size-4" />
            <span className="hidden sm:inline">New Nomination</span>
            <span className="sm:hidden">Nominate</span>
          </Button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
