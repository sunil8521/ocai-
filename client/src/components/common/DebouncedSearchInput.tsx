import { useEffect, useRef, type FormEvent } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { LuLoaderCircle, LuSearch, LuX } from "react-icons/lu"
import { Input } from "@/components/ui/input"
import { useDebounce } from "@/hooks/useDebounce"
import { cn } from "@/lib/utils"

const searchInputSchema = z.object({
  search: z
    .string()
    .max(100, "Search query cannot exceed 100 characters"),
})

type SearchInputValues = z.infer<typeof searchInputSchema>

interface DebouncedSearchInputProps {
  value: string
  onDebouncedChange: (value: string) => void
  isLoading?: boolean
  placeholder?: string
  ariaLabel?: string
  className?: string
  delayMs?: number
}

export function DebouncedSearchInput({
  value,
  onDebouncedChange,
  isLoading = false,
  placeholder = "Search...",
  ariaLabel = "Search",
  className,
  delayMs = 350,
}: DebouncedSearchInputProps) {
  const form = useForm<SearchInputValues>({
    resolver: zodResolver(searchInputSchema),
    mode: "onChange",
    defaultValues: { search: value },
  })

  const watchedSearch = useWatch({
    control: form.control,
    name: "search",
    defaultValue: value,
  })

  const debouncedSearch = useDebounce(watchedSearch ?? "", delayMs)
  const lastCommittedRef = useRef(value)
  const onDebouncedChangeRef = useRef(onDebouncedChange)

  useEffect(() => {
    onDebouncedChangeRef.current = onDebouncedChange
  }, [onDebouncedChange])

  // Sync external URL changes (Reset, Browser Back/Forward) into RHF without overriding typing
  useEffect(() => {
    if (value !== lastCommittedRef.current) {
      lastCommittedRef.current = value
      form.reset({ search: value })
    }
  }, [value, form])

  // Commit valid debounced input to URL/backend query
  useEffect(() => {
    const trimmed = debouncedSearch.trim()
    if (debouncedSearch.length > 100) return
    if (trimmed !== lastCommittedRef.current.trim()) {
      lastCommittedRef.current = trimmed
      onDebouncedChangeRef.current(trimmed)
    }
  }, [debouncedSearch])

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    void form.handleSubmit((values) => {
      const trimmed = values.search.trim()
      lastCommittedRef.current = trimmed
      onDebouncedChange(trimmed)
    })(e)
  }

  const handleClear = () => {
    lastCommittedRef.current = ""
    form.reset({ search: "" })
    onDebouncedChange("")
  }

  const searchError = form.formState.errors.search?.message

  return (
    <form
      onSubmit={handleFormSubmit}
      className={cn("relative flex-1", className)}
      noValidate
    >
      <div className="relative">
        {isLoading ? (
          <LuLoaderCircle
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-[#6D28D9]"
            aria-label="Updating results"
          />
        ) : (
          <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        )}
        <Input
          type="search"
          aria-label={ariaLabel}
          placeholder={placeholder}
          className={cn(
            "h-9 bg-white pl-9 text-xs sm:text-sm",
            watchedSearch ? "pr-8" : "pr-3"
          )}
          {...form.register("search")}
        />
        {watchedSearch && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LuX className="size-3.5" />
          </button>
        )}
      </div>
      {searchError && (
        <p className="mt-1 text-[11px] text-destructive">{searchError}</p>
      )}
    </form>
  )
}
