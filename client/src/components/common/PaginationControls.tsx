import { LuChevronLeft, LuChevronRight, LuLoaderCircle } from "react-icons/lu"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { PaginationMeta } from "@/types/api"

interface PaginationControlsProps {
  meta?: PaginationMeta
  onPageChange: (page: number) => void
  onLimitChange?: (limit: number) => void
  pageSizeOptions?: readonly number[]
  isLoading?: boolean
}

export function PaginationControls({
  meta,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [10, 20, 50],
  isLoading = false,
}: PaginationControlsProps) {
  if (!meta || meta.total <= 0) {
    return null
  }

  const start = (meta.page - 1) * meta.limit + 1
  const end = Math.min(meta.page * meta.limit, meta.total)
  const limitItems = pageSizeOptions.map((size) => ({
    value: String(size),
    label: `${size} / page`,
  }))

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start sm:gap-3">
        <p className="text-xs text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{start}</span>{" "}
          to <span className="font-semibold text-foreground">{end}</span> of{" "}
          <span className="font-semibold text-foreground">{meta.total}</span>{" "}
          results
        </p>

        {onLimitChange && (
          <Select
            value={String(meta.limit)}
            items={limitItems}
            onValueChange={(val) => {
              const parsed = Number(val)
              if (Number.isInteger(parsed) && parsed > 0) {
                onLimitChange(parsed)
              }
            }}
          >
            <SelectTrigger
              aria-label="Items per page"
              className="h-8 w-28 bg-white text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {limitItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-2.5 text-xs"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          <LuChevronLeft className="size-3.5" />
          Previous
        </Button>

        <span className="inline-flex items-center gap-1.5 px-2 text-xs font-medium text-muted-foreground">
          {isLoading && (
            <LuLoaderCircle
              className="size-3.5 animate-spin text-[#6D28D9]"
              aria-label="Loading page"
            />
          )}
          <span>
            Page <span className="text-foreground">{meta.page}</span> of{" "}
            <span className="text-foreground">
              {Math.max(meta.totalPages, 1)}
            </span>
          </span>
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-2.5 text-xs"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
          <LuChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
