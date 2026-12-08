import { AuthLayout } from "@/layouts/AuthLayout"
import { LoginForm } from "../components/LoginForm"

export function LoginPage() {
  return (
    <AuthLayout
      mode="login"
      title={
        <>
          Sign{" "}
          <span className="font-serif font-medium italic tracking-normal text-[#6D28D9]">
            In
          </span>
        </>
      }
      subtitle="Access your OCAI Awards 2026 dashboard and nominations."
    >
      <LoginForm />
    </AuthLayout>
  )
}
