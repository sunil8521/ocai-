import { BrowserRouter, Navigate, Route, Routes } from "react-router"
import { ProtectedRoute } from "@/routes/ProtectedRoute"
import { RoleRoute } from "@/routes/RoleRoute"
import { GuestRoute } from "@/routes/GuestRoute"
import { CustomerLayout } from "@/layouts/CustomerLayout"
import { AdminLayout } from "@/layouts/AdminLayout"
import { LandingPage } from "@/features/landing/LandingPage"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { RegisterPage } from "@/features/auth/pages/RegisterPage"
import { AwardsCatalogPage } from "@/features/awards/pages/AwardsCatalogPage"
import { CustomerDashboardPage } from "@/features/nominations/pages/CustomerDashboardPage"
import { NominatePage } from "@/features/nominations/pages/NominatePage"
import { MyNominationsPage } from "@/features/nominations/pages/MyNominationsPage"
import { AdminDashboardPage } from "@/features/admin/pages/AdminDashboardPage"
import { AdminNominationsPage } from "@/features/admin/pages/AdminNominationsPage"
import { AdminAwardsPage } from "@/features/admin/pages/AdminAwardsPage"
import { AdminUsersPage } from "@/features/users/pages/AdminUsersPage"
import {
  NotFoundPage,
  UnauthorizedPage,
} from "@/components/common/FallbackPages"
import { useAuthStore } from "@/store/authStore"

function AwardsRouteElement() {
  const user = useAuthStore((state) => state.user)
  if (user?.role === "admin") {
    return <Navigate to="/admin/awards" replace />
  }
  if (user?.role === "customer") {
    return <CustomerLayout />
  }
  return <AwardsCatalogPage />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Guest-only Showcase Landing & Auth Routes (logged-in users redirect to dashboard) */}
        <Route element={<GuestRoute />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Public / Customer-Shell Aware Awards Directory */}
        <Route path="/awards" element={<AwardsRouteElement />}>
          <Route index element={<AwardsCatalogPage />} />
        </Route>

        {/* Protected Customer Portal */}
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allowedRole="customer" />}>
            <Route element={<CustomerLayout />}>
              <Route path="/dashboard" element={<CustomerDashboardPage />} />
              <Route path="/nominate" element={<NominatePage />} />
              <Route path="/nominate/:awardId" element={<NominatePage />} />
              <Route path="/my-nominations" element={<MyNominationsPage />} />
            </Route>
          </Route>

          {/* Protected Admin Portal */}
          <Route element={<RoleRoute allowedRole="admin" />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route
                index
                element={<Navigate to="/admin/dashboard" replace />}
              />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="nominations" element={<AdminNominationsPage />} />
              <Route path="awards" element={<AdminAwardsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>
        </Route>

        {/* Fallbacks */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
