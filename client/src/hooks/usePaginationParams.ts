import { useCallback } from "react"
import { useSearchParams } from "react-router"

export function usePaginationParams(initialPage = 1, initialLimit = 10) {
  const [searchParams, setSearchParams] = useSearchParams()

  const rawPage = Number(searchParams.get("page"))
  const page =
    Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : initialPage

  const rawLimit = Number(searchParams.get("limit"))
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1 && rawLimit <= 100
      ? rawLimit
      : initialLimit

  const setPage = useCallback(
    (nextPage: number) => {
      const normalized = Math.max(1, Math.floor(nextPage))
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (normalized === initialPage) {
            next.delete("page")
          } else {
            next.set("page", String(normalized))
          }
          return next
        },
        { replace: false }
      )
    },
    [initialPage, setSearchParams]
  )

  const setLimit = useCallback(
    (nextLimit: number) => {
      const normalized = Math.min(100, Math.max(1, Math.floor(nextLimit)))
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete("page")
          if (normalized === initialLimit) {
            next.delete("limit")
          } else {
            next.set("limit", String(normalized))
          }
          return next
        },
        { replace: false }
      )
    },
    [initialLimit, setSearchParams]
  )

  const resetPage = useCallback(() => {
    setSearchParams(
      (prev) => {
        if (!prev.has("page")) return prev
        const next = new URLSearchParams(prev)
        next.delete("page")
        return next
      },
      { replace: true }
    )
  }, [setSearchParams])

  return {
    page,
    limit,
    setPage,
    setLimit,
    resetPage,
  }
}
