import type { NextFunction, Request, Response } from "express"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { verifyAccessToken } from "../utils/jwt.js"

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim()
    if (token) return token
  }
  const cookieToken = req.cookies?.ocai_access_token
  if (typeof cookieToken === "string" && cookieToken.trim()) {
    return cookieToken.trim()
  }
  return null
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req)
    if (!token) {
      throw ApiError.unauthorized("Authentication token is required")
    }

    const payload = verifyAccessToken(token)
    const user = await User.findById(payload.sub)

    if (!user) {
      throw ApiError.unauthorized("User account no longer exists")
    }
    if (!user.isActive) {
      throw ApiError.forbidden("Your account has been deactivated")
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      fullName: user.fullName,
    }

    next()
  } catch (error) {
    if (error instanceof ApiError) {
      next(error)
      return
    }
    next(ApiError.unauthorized("Invalid or expired authentication token"))
  }
}
