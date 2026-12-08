import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link } from "react-router"
import {
  LuArrowRight,
  LuEye,
  LuEyeOff,
  LuLoaderCircle,
  LuLock,
  LuMail,
} from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { extractApiErrorMessage, extractFieldErrors } from "@/lib/formatters"
import { useLoginMutation } from "../hooks/useAuthMutations"
import { loginSchema, type LoginFormValues } from "../schemas/authSchemas"

const authInputClass =
  "h-11 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/70 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-[#64748B]/60 transition-all outline-none focus:border-[#6D28D9] focus:bg-white focus:ring-2 focus:ring-[#6D28D9]/15"

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const loginMutation = useLoginMutation()

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    loginMutation.mutate(values, {
      onError: (error) => {
        extractFieldErrors(error).forEach(({ field, message }) => {
          if (field === "email" || field === "password") {
            form.setError(field, { message })
          }
        })
      },
    })
  })

  const { errors } = form.formState

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {loginMutation.isError && (
        <Alert variant="destructive">
          <AlertDescription>
            {extractApiErrorMessage(
              loginMutation.error,
              "Invalid email or password."
            )}
          </AlertDescription>
        </Alert>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="mb-2 block text-[11px] font-bold tracking-[0.15em] text-[#64748B] uppercase"
        >
          Email Address
        </label>
        <div className="relative">
          <LuMail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]/70" />
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={authInputClass}
            {...form.register("email")}
          />
        </div>
        {errors.email && (
          <p className="mt-1.5 text-xs text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-2 block text-[11px] font-bold tracking-[0.15em] text-[#64748B] uppercase"
        >
          Password
        </label>
        <div className="relative">
          <LuLock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]/70" />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className={`${authInputClass} pr-11`}
            {...form.register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#64748B]/70 transition-colors hover:text-[#0F172A]"
          >
            {showPassword ? (
              <LuEyeOff className="size-4" />
            ) : (
              <LuEye className="size-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1.5 text-xs text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={loginMutation.isPending}
        aria-busy={loginMutation.isPending}
        className="h-12 w-full gap-2 rounded-xl bg-[#6D28D9] text-sm font-bold text-white shadow-md shadow-[#6D28D9]/20 transition hover:bg-[#5B21B6]"
      >
        {loginMutation.isPending && (
          <LuLoaderCircle className="size-4 animate-spin" />
        )}
        <span>{loginMutation.isPending ? "Signing In..." : "Sign In"}</span>
        {!loginMutation.isPending && <LuArrowRight className="size-4" />}
      </Button>

      <div className="pt-2 text-center text-sm text-[#64748B] md:hidden">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="font-bold text-[#6D28D9] hover:underline"
        >
          Register
        </Link>
      </div>
    </form>
  )
}
