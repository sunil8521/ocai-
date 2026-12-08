import { AuthLayout } from "@/layouts/AuthLayout"
import { RegisterForm } from "../components/RegisterForm"

export function RegisterPage() {
  return (
    <AuthLayout
      mode="register"
      title={
        <>
          Create{" "}
          <span className="font-serif font-medium italic tracking-normal text-[#6D28D9]">
            Account
          </span>
        </>
      }
      subtitle="Join OCAI Awards 2026 to nominate in up to two distinct categories."
    >
      <RegisterForm />
    </AuthLayout>
  )
}
