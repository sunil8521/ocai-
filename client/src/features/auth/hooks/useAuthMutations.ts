import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useLocation, useNavigate } from "react-router"
import { toast } from "sonner"
import { authApi } from "../api/authApi"
import { useAuthStore } from "@/store/authStore"
import { extractApiErrorMessage } from "@/lib/formatters"

export function useLoginMutation() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setSession(data.user)
      queryClient.invalidateQueries({ queryKey: ["auth"] })
      toast.success(`Welcome back, ${data.user.fullName}`)

      const state = location.state as { from?: string } | null
      const defaultPath =
        data.user.role === "admin" ? "/admin/dashboard" : "/dashboard"
      const target =
        state?.from && !state.from.startsWith("/login")
          ? state.from
          : defaultPath
      navigate(target, { replace: true })
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, "Invalid email or password"))
    },
  })
}

export function useRegisterMutation() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setSession(data.user)
      queryClient.invalidateQueries({ queryKey: ["auth"] })
      toast.success("Account created! Welcome to OCAI Awards 2026.")
      navigate("/dashboard", { replace: true })
    },
    onError: (error) => {
      toast.error(extractApiErrorMessage(error, "Registration failed"))
    },
  })
}

export function useLogoutMutation() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clearSession = useAuthStore((state) => state.clearSession)

  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout()
      } catch {
        // Proceed with local session clearing even if server/token already expired
      }
    },
    onSettled: () => {
      clearSession()
      queryClient.clear()
      toast.success("Signed out successfully")
      navigate("/login", { replace: true })
    },
  })
}
