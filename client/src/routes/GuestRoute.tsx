import { Navigate, Outlet } from "react-router"
import { useAuthStore } from "@/store/authStore"

export function GuestRoute() {
  const user = useAuthStore((state) => state.user)

  if (user) {
    const target = user.role === "admin" ? "/admin/dashboard" : "/dashboard"
    return <Navigate to={target} replace />
  }

  return <Outlet />
}
