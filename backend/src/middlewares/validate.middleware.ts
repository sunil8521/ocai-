import type { NextFunction, Request, Response } from "express"
import type { ZodType } from "zod"
import { ApiError, type ApiFieldError } from "../utils/ApiError.js"

interface ValidationSchemas {
  body?: ZodType
  query?: ZodType
  params?: ZodType
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const details: ApiFieldError[] = []
    const validated: {
      body?: unknown
      query?: unknown
      params?: unknown
    } = {}

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body)
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            field: issue.path.join(".") || "body",
            message: issue.message,
          })
        }
      } else {
        validated.body = result.data
        req.body = result.data
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query)
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            field: issue.path.join(".") || "query",
            message: issue.message,
          })
        }
      } else {
        validated.query = result.data
      }
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params)
      if (!result.success) {
        for (const issue of result.error.issues) {
          details.push({
            field: issue.path.join(".") || "params",
            message: issue.message,
          })
        }
      } else {
        validated.params = result.data
      }
    }

    if (details.length > 0) {
      next(
        ApiError.badRequest(
          details[0]?.message ?? "Validation failed",
          "VALIDATION_ERROR",
          details
        )
      )
      return
    }

    res.locals.validated = validated
    next()
  }
}
