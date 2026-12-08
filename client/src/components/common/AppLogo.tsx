import { Link } from "react-router"
import { cn } from "cn"

interface AppLogoProps {
  variant?: "dark" | "light"
  compact?: boolean
  to?: string
  subtitle?: string
  className?: string
  logoHeightClassName?: string
}

export function AppLogo({
  variant = "dark",
  compact = false,
  to = "/",
  subtitle,
  className,
  logoHeightClassName = "h-10",
}: AppLogoProps) {
  if (variant === "dark" && !compact && !subtitle) {
    return (
      <Link
        to={to}
        className={cn("inline-flex items-center gap-2 focus:outline-none", className)}
      >
        <img
          src="/OCAI Awards 2026 Logo.png"
          alt="OCAI Awards 2026"
          className={cn("w-auto object-contain select-none", logoHeightClassName)}
        />
      </Link>
    )
  }

  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-2.5 focus:outline-none",
        className
      )}
    >
      <img
        src="/Golden Star Trophy with Laurel Wreath.png"
        alt="OCAI Awards 2026 Trophy"
        className={cn(
          "shrink-0 object-contain select-none",
          compact ? "h-8 w-8" : "h-9 w-9"
        )}
      />
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span
            className={cn(
              "font-heading text-sm font-bold tracking-tight",
              variant === "dark" ? "text-white" : "text-foreground"
            )}
          >
            {subtitle ?? "OCAI Awards"}
          </span>
          <span className="font-heading text-xs font-bold text-[#F59E0B]">
            2026
          </span>
        </div>
      )}
    </Link>
  )
}
