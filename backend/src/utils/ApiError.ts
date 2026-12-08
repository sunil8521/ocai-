export interface ApiFieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  public readonly statusCode: number
  public readonly code: string
  public readonly details?: ApiFieldError[]

  constructor(
    statusCode: number,
    message: string,
    code = "API_ERROR",
    details?: ApiFieldError[]
  ) {
    super(message)
    this.name = "ApiError"
    this.statusCode = statusCode
    this.code = code
    this.details = details
  }

  static badRequest(
    message: string,
    code = "BAD_REQUEST",
    details?: ApiFieldError[]
  ) {
    return new ApiError(400, message, code, details)
  }

  static unauthorized(message = "Authentication required", code = "UNAUTHORIZED") {
    return new ApiError(401, message, code)
  }

  static forbidden(
    message = "You do not have permission to perform this action",
    code = "FORBIDDEN"
  ) {
    return new ApiError(403, message, code)
  }

  static notFound(
    message = "Resource not found",
    code = "NOT_FOUND",
    details?: ApiFieldError[]
  ) {
    return new ApiError(404, message, code, details)
  }

  static conflict(
    message: string,
    code = "CONFLICT",
    details?: ApiFieldError[]
  ) {
    return new ApiError(409, message, code, details)
  }

  static internal(message = "Internal server error", code = "INTERNAL_ERROR") {
    return new ApiError(500, message, code)
  }
}
