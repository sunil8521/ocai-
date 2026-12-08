import type { ReactNode } from "react"
import { LuInbox, LuTriangleAlert, LuRefreshCw } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "cn"

interface EmptyStateProps {
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <Card className={cn("border-dashed border-border bg-card", className)}>
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          {icon ?? <LuInbox className="size-5" />}
        </div>
        <h3 className="font-heading text-base font-semibold text-foreground">
          {title}
        </h3>
        <p className="mt-1 max-w-md text-xs text-muted-foreground">
          {description}
        </p>
        {action && <div className="mt-4">{action}</div>}
      </CardContent>
    </Card>
  )
}

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <Card className={cn("border-rose-200 bg-rose-50/50", className)}>
      <CardContent className="flex flex-col items-center justify-center py-10 text-center">
        <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <LuTriangleAlert className="size-5" />
        </div>
        <h3 className="font-heading text-sm font-semibold text-foreground">
          {title}
        </h3>
        <p className="mt-1 max-w-md text-xs text-muted-foreground">{message}</p>
        {onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-4 h-8 gap-1.5 text-xs"
          >
            <LuRefreshCw className="size-3.5" />
            Try Again
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="border border-border bg-card p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-28 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </Card>
      ))}
    </div>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-4">
      <Skeleton className="h-8 w-full" />
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-11 w-full" />
      ))}
    </div>
  )
}
