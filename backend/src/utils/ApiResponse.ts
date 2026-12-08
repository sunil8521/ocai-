import type { Response } from "express"

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface SuccessResponseOptions<T> {
  statusCode?: number
  message: string
  data: T
  meta?: PaginationMeta
}

export function sendSuccess<T>(
  res: Response,
  { statusCode = 200, message, data, meta }: SuccessResponseOptions<T>
): Response {
  const payload: {
    success: true
    message: string
    data: T
    meta?: PaginationMeta
  } = {
    success: true,
    message,
    data,
  }

  if (meta) {
    payload.meta = meta
  }

  return res.status(statusCode).json(payload)
}
