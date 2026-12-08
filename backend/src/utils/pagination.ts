import type { PaginationMeta } from "./ApiResponse.js"

export interface PaginationParams {
  page: number
  limit: number
  skip: number
}

export function parsePaginationParams(
  rawPage?: unknown,
  rawLimit?: unknown,
  defaultLimit = 10,
  maxLimit = 100
): PaginationParams {
  const parsedPage = Number(rawPage)
  const parsedLimit = Number(rawLimit)

  const page =
    Number.isFinite(parsedPage) && parsedPage >= 1
      ? Math.floor(parsedPage)
      : 1
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit >= 1
      ? Math.min(Math.floor(parsedLimit), maxLimit)
      : defaultLimit

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  }
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  }
}
