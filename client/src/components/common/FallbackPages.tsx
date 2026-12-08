import { Link } from "react-router"
import { LuArrowLeft, LuShieldAlert, LuSearchX } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/authStore"

export function UnauthorizedPage() {
  const user = useAuthStore((state) => state.user)
  const homePath = user?.role === "admin" ? "/admin/dashboard" : "/dashboard"

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB] px-4">
      <div className="max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <LuShieldAlert className="size-7" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to view this area. Please return to your
          assigned portal.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button
            nativeButton={false}
            render={<Link to={user ? homePath : "/"} />}
            size="lg"
            className="bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
          >
            <LuArrowLeft className="size-4" />
            Return to Portal
          </Button>
        </div>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  const user = useAuthStore((state) => state.user)
  const targetPath = user
    ? user.role === "admin"
      ? "/admin/dashboard"
      : "/dashboard"
    : "/"

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB] px-4">
      <div className="max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
          <LuSearchX className="size-7" />
        </div>
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          404 Not Found
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-foreground">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button
            nativeButton={false}
            render={<Link to={targetPath} />}
            size="lg"
            className="bg-[#6D28D9] text-white hover:bg-[#5B21B6]"
          >
            <LuArrowLeft className="size-4" />
            {user ? "Back to Dashboard" : "Back to Home"}
          </Button>
        </div>
      </div>
    </div>
  )
}
