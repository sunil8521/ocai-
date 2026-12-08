import type { ReactNode } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "cn"

interface StatCardProps {
  label: string
  value: number | string
  icon: ReactNode
  iconBgClassName?: string
  description?: string
  className?: string
}

export function StatCard({
  label,
  value,
  icon,
  iconBgClassName = "bg-[#F3EEFD] text-[#6D28D9]",
  description,
  className,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-200/80 hover:shadow-sm",
        className
      )}
    >
      <CardContent className="flex items-start justify-between gap-3 pt-4">
        <div className="space-y-1">
          <div
            className={cn(
              "mb-2 inline-flex size-9 items-center justify-center rounded-lg",
              iconBgClassName
            )}
          >
            {icon}
          </div>
          <p className="font-heading text-2xl font-bold tracking-tight text-foreground">
            {value}
          </p>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          {description && (
            <p className="text-[11px] text-muted-foreground/80">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
