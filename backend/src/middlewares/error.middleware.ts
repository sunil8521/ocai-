import type { NextFunction, Request, Response } from "express"
import mongoose from "mongoose"
import { ZodError } from "zod"
import { env } from "../config/env.js"
import { ApiError, type ApiFieldError } from "../utils/ApiError.js"

interface MongoDuplicateError extends Error {
  code?: number
  keyPattern?: Record<string, unknown>
}

function handleDuplicateKeyError(err: MongoDuplicateError): ApiError {
  const keys = Object.keys(err.keyPattern ?? {})
  if (keys.includes("email")) {
    return ApiError.conflict(
      "An account with this email address already exists",
      "DUPLICATE_EMAIL",
      [{ field: "email", message: "Email address is already registered" }]
    )
  }
  if (keys.includes("submittedBy") && keys.includes("award")) {
    return ApiError.conflict(
      "You have already submitted a nomination in this award category",
      "DUPLICATE_USER_CATEGORY",
      [{ field: "awardId", message: "You already nominated in this category" }]
    )
  }
  if (keys.includes("award") && keys.includes("nomineeEmail")) {
    return ApiError.conflict(
      "This nominee email has already been nominated in this award category",
      "DUPLICATE_NOMINEE_IN_CATEGORY",
      [
        {
          field: "nomineeEmail",
          message: "Nominee email is already submitted for this category",
        },
      ]
    )
  }
  if (keys.includes("title") || keys.includes("slug")) {
    return ApiError.conflict(
      "An award category with this title already exists",
      "DUPLICATE_AWARD",
      [{ field: "title", message: "Award title already exists" }]
    )
  }
  return ApiError.conflict("Duplicate resource already exists", "DUPLICATE_KEY")
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let normalized: ApiError

  if (err instanceof ApiError) {
    normalized = err
  } else if (err instanceof ZodError) {
    const details: ApiFieldError[] = err.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }))
    normalized = ApiError.badRequest(
      details[0]?.message ?? "Validation failed",
      "VALIDATION_ERROR",
      details
    )
  } else if (err instanceof mongoose.Error.ValidationError) {
    const details: ApiFieldError[] = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }))
    normalized = ApiError.badRequest(
      details[0]?.message ?? "Database validation failed",
      "VALIDATION_ERROR",
      details
    )
  } else if (err instanceof mongoose.Error.CastError) {
    normalized = ApiError.badRequest(
      `Invalid value for ${err.path}`,
      "INVALID_ID"
    )
  } else if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as MongoDuplicateError).code === 11000
  ) {
    normalized = handleDuplicateKeyError(err as MongoDuplicateError)
  } else {
    const message =
      env.NODE_ENV === "production"
        ? "Internal server error"
        : err instanceof Error
          ? err.message
          : "Internal server error"
    normalized = ApiError.internal(message)
  }

  if (env.NODE_ENV !== "test" && normalized.statusCode >= 500) {
    console.error("[API Error]", err)
  }

  res.status(normalized.statusCode).json({
    success: false,
    message: normalized.message,
    error: {
      code: normalized.code,
      ...(normalized.details ? { details: normalized.details } : {}),
    },
  })
}
