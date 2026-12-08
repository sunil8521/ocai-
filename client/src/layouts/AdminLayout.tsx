import { useState } from "react"
import { NavLink, Outlet } from "react-router"
import {
  LuLayoutDashboard,
  LuAward,
  LuClipboardList,
  LuUsers,
  LuLoaderCircle,
  LuLogOut,
  LuMenu,
  LuPanelLeftClose,
  LuPanelLeftOpen,
  LuShieldCheck,
} from "react-icons/lu"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { AppLogo } from "@/components/common/AppLogo"
import { useAuthStore } from "@/store/authStore"
import { useUiStore } from "@/store/uiStore"
import { useLogoutMutation } from "@/features/auth/hooks/useAuthMutations"
import { getInitials } from "@/lib/formatters"

const adminNavItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LuLayoutDashboard },
  { to: "/admin/awards", label: "Awards", icon: LuAward },
  { to: "/admin/nominations", label: "Nominations", icon: LuClipboardList },
  { to: "/admin/users", label: "Users", icon: LuUsers },
]

function AdminSidebarContent({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const user = useAuthStore((state) => state.user)
  const logoutMutation = useLogoutMutation()

  return (
    <div className="flex h-full flex-col bg-[#1D0B3B] text-white">
      <div
        className={cn(
          "flex h-16 items-center border-b border-white/10",
          collapsed ? "justify-center px-2" : "px-5"
        )}
      >
        <AppLogo
          variant="dark"
          compact={collapsed}
          subtitle="OCAI Admin"
          to="/admin/dashboard"
        />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {adminNavItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-2",
                isActive
                  ? "bg-[#6D28D9] text-white shadow-sm"
                  : "text-purple-100/75 hover:bg-white/10 hover:text-white"
              )
            }
          >
            <Icon className="size-4 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        {user && (
          <div
            className={cn(
              "flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5",
              collapsed && "justify-center px-2"
            )}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-xs font-bold text-[#0F172A]">
              {getInitials(user.fullName)}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {user.fullName}
                </p>
                <p className="truncate text-[11px] text-purple-200/75">
                  {user.email}
                </p>
              </div>
            )}
          </div>
        )}

        <Button
          type="button"
          variant="ghost"
          size="lg"
          disabled={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "w-full justify-start gap-3 px-3.5 text-sm text-purple-100/80 hover:bg-white/10 hover:text-white",
            collapsed && "justify-center px-2"
          )}
        >
          {logoutMutation.isPending ? (
            <LuLoaderCircle className="size-4 shrink-0 animate-spin" />
          ) : (
            <LuLogOut className="size-4 shrink-0" />
          )}
          {!collapsed && (
            <span>{logoutMutation.isPending ? "Signing out..." : "Logout"}</span>
          )}
        </Button>
      </div>
    </div>
  )
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const collapsed = useUiStore((state) => state.adminSidebarCollapsed)
  const toggleAdminSidebar = useUiStore((state) => state.toggleAdminSidebar)

  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border transition-all duration-200 lg:block",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">
          <AdminSidebarContent collapsed={collapsed} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border bg-white/95 px-3 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-lg"
                    className="shrink-0 lg:hidden"
                    aria-label="Open admin navigation"
                  />
                }
              >
                <LuMenu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[82vw] max-w-68 border-0 p-0">
                <AdminSidebarContent onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>

            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              onClick={toggleAdminSidebar}
              className="hidden shrink-0 text-muted-foreground lg:inline-flex"
              aria-label="Toggle sidebar"
            >
              {collapsed ? (
                <LuPanelLeftOpen className="size-4" />
              ) : (
                <LuPanelLeftClose className="size-4" />
              )}
            </Button>

            <span className="truncate text-xs font-medium text-muted-foreground">
              <span className="hidden sm:inline">OCAI Awards 2026 — </span>
              Admin Console
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-purple-200 bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary sm:px-3 sm:text-xs">
              <LuShieldCheck className="size-3.5 shrink-0" />
              <span>Admin Mode</span>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
