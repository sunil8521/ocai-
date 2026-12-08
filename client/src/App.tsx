import { useEffect } from "react"
import { AppProviders } from "@/app/providers"
import { AppRouter } from "@/app/router"
import { authApi } from "@/features/auth/api/authApi"
import { queryClient } from "@/lib/queryClient"
import { queryKeys } from "@/lib/queryKeys"
import { useAuthStore } from "@/store/authStore"

export function App() {
  const isHydrating = useAuthStore((state) => state.isHydrating)
  const setSession = useAuthStore((state) => state.setSession)
  const clearSession = useAuthStore((state) => state.clearSession)

  useEffect(() => {
    window.localStorage.removeItem("ocai-awards-auth")
    let cancelled = false

    authApi
      .fetchMe()
      .then((data) => {
        if (cancelled) return
        queryClient.setQueryData(queryKeys.auth.me(), data)
        setSession(data.user)
      })
      .catch(() => {
        if (cancelled) return
        queryClient.removeQueries({ queryKey: queryKeys.auth.me() })
        clearSession()
      })

    return () => {
      cancelled = true
    }
  }, [setSession, clearSession])

  if (isHydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB]">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-[#6D28D9] border-t-transparent" />
          <p className="text-xs font-medium text-muted-foreground">
            Checking session...
          </p>
        </div>
      </div>
    )
  }

  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  )
}

export default App
