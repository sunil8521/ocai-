import {
  LuClock3,
  LuCircleCheck,
  LuCircleX,
  LuShieldCheck,
  LuUser,
} from "react-icons/lu"
import { cn } from "cn"
import type { NominationStatus } from "@/types/nomination"

interface StatusBadgeProps {
  status: NominationStatus
  className?: string
}

const statusStyles: Record<
  NominationStatus,
  { wrapper: string; Icon: typeof LuClock3 }
> = {
  Pending: {
    wrapper: "border-amber-200 bg-amber-50 text-amber-800",
    Icon: LuClock3,
  },
  Accepted: {
    wrapper: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: LuCircleCheck,
  },
  Rejected: {
    wrapper: "border-rose-200 bg-rose-50 text-rose-700",
    Icon: LuCircleX,
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { wrapper, Icon } = statusStyles[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        wrapper,
        className
      )}
    >
      <Icon className="size-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  )
}

interface ActiveBadgeProps {
  isActive: boolean
  className?: string
}

export function ActiveBadge({ isActive, className }: ActiveBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        isActive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-100 text-slate-600",
        className
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          isActive ? "bg-emerald-500" : "bg-slate-400"
        )}
      />
      <span>{isActive ? "Active" : "Inactive"}</span>
    </span>
  )
}

export function RoleBadge({ role }: { role: "customer" | "admin" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        role === "admin"
          ? "border-purple-200 bg-purple-50 text-[#6D28D9]"
          : "border-slate-200 bg-slate-50 text-slate-700"
      )}
    >
      {role === "admin" ? (
        <LuShieldCheck className="size-3" />
      ) : (
        <LuUser className="size-3 text-[#6D28D9]" />
      )}
      {role}
    </span>
  )
}
