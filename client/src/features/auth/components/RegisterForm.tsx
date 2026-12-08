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
  LuPhone,
  LuUser,
} from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { extractApiErrorMessage, extractFieldErrors } from "@/lib/formatters"
import { useRegisterMutation } from "../hooks/useAuthMutations"
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/authSchemas"

const authInputClass =
  "h-11 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]/70 pr-4 pl-10 text-sm text-[#0F172A] placeholder:text-[#64748B]/60 transition-all outline-none focus:border-[#6D28D9] focus:bg-white focus:ring-2 focus:ring-[#6D28D9]/15"

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const registerMutation = useRegisterMutation()

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      mobileNumber: "",
      password: "",
      confirmPassword: "",
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    registerMutation.mutate(
      {
        fullName: values.fullName,
        email: values.email,
        mobileNumber: values.mobileNumber,
        password: values.password,
      },
      {
        onError: (error) => {
          const fieldErrors = extractFieldErrors(error)
          fieldErrors.forEach(({ field, message }) => {
            if (
              field === "fullName" ||
              field === "email" ||
              field === "mobileNumber" ||
              field === "password"
            ) {
              form.setError(field, { message })
            }
          })
        },
      }
    )
  })

  const { errors } = form.formState

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {registerMutation.isError && (
        <Alert variant="destructive">
          <AlertDescription>
            {extractApiErrorMessage(
              registerMutation.error,
              "Unable to complete registration."
            )}
          </AlertDescription>
        </Alert>
      )}

      <div>
        <label
          htmlFor="register-name"
          className="mb-1.5 block text-[11px] font-bold tracking-[0.15em] text-[#64748B] uppercase"
        >
          Full Name
        </label>
        <div className="relative">
          <LuUser className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]/70" />
          <input
            id="register-name"
            type="text"
            placeholder="Aarav Sharma"
            className={authInputClass}
            {...form.register("fullName")}
          />
        </div>
        {errors.fullName && (
          <p className="mt-1 text-xs text-destructive">
            {errors.fullName.message}
          </p>
        )}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-[11px] font-bold tracking-[0.15em] text-[#64748B] uppercase"
          >
            Email Address
          </label>
          <div className="relative">
            <LuMail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]/70" />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="aarav@example.com"
              className={authInputClass}
              {...form.register("email")}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-mobile"
            className="mb-1.5 block text-[11px] font-bold tracking-[0.15em] text-[#64748B] uppercase"
          >
            Mobile Number
          </label>
          <div className="relative">
            <LuPhone className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]/70" />
            <input
              id="register-mobile"
              type="tel"
              placeholder="+919876543210"
              className={authInputClass}
              {...form.register("mobileNumber")}
            />
          </div>
          {errors.mobileNumber && (
            <p className="mt-1 text-xs text-destructive">
              {errors.mobileNumber.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-[11px] font-bold tracking-[0.15em] text-[#64748B] uppercase"
          >
            Password
          </label>
          <div className="relative">
            <LuLock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]/70" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Min 8 chars"
              className={`${authInputClass} pr-10`}
              {...form.register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B]/70 hover:text-[#0F172A]"
            >
              {showPassword ? (
                <LuEyeOff className="size-4" />
              ) : (
                <LuEye className="size-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-1.5 block text-[11px] font-bold tracking-[0.15em] text-[#64748B] uppercase"
          >
            Confirm Password
          </label>
          <div className="relative">
            <LuLock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]/70" />
            <input
              id="register-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat password"
              className={`${authInputClass} pr-10`}
              {...form.register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#64748B]/70 hover:text-[#0F172A]"
            >
              {showConfirmPassword ? (
                <LuEyeOff className="size-4" />
              ) : (
                <LuEye className="size-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={registerMutation.isPending}
        aria-busy={registerMutation.isPending}
        className="mt-1 h-12 w-full gap-2 rounded-xl bg-[#6D28D9] text-sm font-bold text-white shadow-md shadow-[#6D28D9]/20 transition hover:bg-[#5B21B6]"
      >
        {registerMutation.isPending && (
          <LuLoaderCircle className="size-4 animate-spin" />
        )}
        <span>
          {registerMutation.isPending ? "Creating Account..." : "Create Account"}
        </span>
        {!registerMutation.isPending && <LuArrowRight className="size-4" />}
      </Button>

      <div className="pt-2 text-center text-sm text-[#64748B] md:hidden">
        Already have an account?{" "}
        <Link to="/login" className="font-bold text-[#6D28D9] hover:underline">
          Sign In
        </Link>
      </div>
    </form>
  )
}
