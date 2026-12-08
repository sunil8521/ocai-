import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router"

export interface UrlListParamsConfig<F extends Record<string, string>> {
  defaultLimit?: number
  allowedLimits?: readonly number[]
  defaultFilters: F
  validators?: Partial<{ [K in keyof F]: readonly string[] }>
  preservedKeys?: readonly string[]
}

const DEFAULT_ALLOWED_LIMITS = [10, 20, 50] as const

export function useUrlListParams<F extends Record<string, string>>({
  defaultLimit = 10,
  allowedLimits = DEFAULT_ALLOWED_LIMITS,
  defaultFilters,
  validators,
  preservedKeys,
}: UrlListParamsConfig<F>) {
  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get("search") ?? ""

  const rawPage = Number(searchParams.get("page"))
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1

  const rawLimit = Number(searchParams.get("limit"))
  const limit =
    Number.isInteger(rawLimit) &&
    rawLimit >= 1 &&
    rawLimit <= 100 &&
    allowedLimits.includes(rawLimit)
      ? rawLimit
      : defaultLimit

  const filters = useMemo(() => {
    const resolved = { ...defaultFilters } as F
    for (const key of Object.keys(defaultFilters) as Array<keyof F>) {
      const urlVal = searchParams.get(String(key))
      if (!urlVal) continue
      const allowed = validators?.[key]
      if (!allowed || allowed.includes(urlVal)) {
        resolved[key] = urlVal as F[keyof F]
      }
    }
    return resolved
  }, [searchParams, defaultFilters, validators])

  const hasActiveFilters = useMemo(() => {
    if (search.trim().length > 0) return true
    return (Object.keys(defaultFilters) as Array<keyof F>).some(
      (key) => filters[key] !== defaultFilters[key]
    )
  }, [search, filters, defaultFilters])

  const setSearch = useCallback(
    (nextSearch: string) => {
      const normalized = nextSearch.trim()
      setSearchParams(
        (prev) => {
          const current = (prev.get("search") ?? "").trim()
          if (current === normalized) {
            return prev
          }
          const next = new URLSearchParams(prev)
          next.delete("page")
          if (normalized.length > 0) {
            next.set("search", normalized)
          } else {
            next.delete("search")
          }
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const setFilter = useCallback(
    <K extends keyof F>(key: K, value: F[K]) => {
      const defaultValue = defaultFilters[key]
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete("page")
          if (!value || value === defaultValue) {
            next.delete(String(key))
          } else {
            next.set(String(key), String(value))
          }
          return next
        },
        { replace: false }
      )
    },
    [defaultFilters, setSearchParams]
  )

  const setPage = useCallback(
    (nextPage: number) => {
      const normalized = Math.max(1, Math.floor(nextPage))
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (normalized <= 1) {
            next.delete("page")
          } else {
            next.set("page", String(normalized))
          }
          return next
        },
        { replace: false }
      )
    },
    [setSearchParams]
  )

  const setLimit = useCallback(
    (nextLimit: number) => {
      const normalized = allowedLimits.includes(nextLimit)
        ? nextLimit
        : defaultLimit
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete("page")
          if (normalized === defaultLimit) {
            next.delete("limit")
          } else {
            next.set("limit", String(normalized))
          }
          return next
        },
        { replace: false }
      )
    },
    [allowedLimits, defaultLimit, setSearchParams]
  )

  const resetAll = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams()
        if (preservedKeys) {
          for (const preserved of preservedKeys) {
            const val = prev.get(preserved)
            if (val !== null) next.set(preserved, val)
          }
        }
        return next
      },
      { replace: false }
    )
  }, [preservedKeys, setSearchParams])

  return {
    search,
    filters,
    page,
    limit,
    hasActiveFilters,
    setSearch,
    setFilter,
    setPage,
    setLimit,
    resetAll,
  }
}
