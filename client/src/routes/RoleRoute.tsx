import { Navigate, Outlet } from "react-router"
import { useAuthStore } from "@/store/authStore"
import type { UserRole } from "@/types/auth"

interface RoleRouteProps {
  allowedRole: UserRole
}

export function RoleRoute({ allowedRole }: RoleRouteProps) {
  const user = useAuthStore((state) => state.user)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== allowedRole) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}
