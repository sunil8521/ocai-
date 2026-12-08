import type { Request, Response } from "express"
import { env } from "../../config/env.js"
import { ApiError } from "../../utils/ApiError.js"
import { sendSuccess } from "../../utils/ApiResponse.js"
import { asyncHandler } from "../../utils/asyncHandler.js"
import { authService } from "./auth.service.js"
import type { LoginInput, RegisterInput } from "./auth.validation.js"

const ACCESS_COOKIE_NAME = "ocai_access_token"

export const registerController = asyncHandler(
  async (req: Request, res: Response) => {
    const payload = req.body as RegisterInput
    const result = await authService.register(payload)

    res.cookie(ACCESS_COOKIE_NAME, result.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    return sendSuccess(res, {
      statusCode: 201,
      message: "Account registered successfully",
      data: result,
    })
  }
)

export const loginController = asyncHandler(
  async (req: Request, res: Response) => {
    const payload = req.body as LoginInput
    const result = await authService.login(payload)

    res.cookie(ACCESS_COOKIE_NAME, result.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    return sendSuccess(res, {
      statusCode: 200,
      message: "Signed in successfully",
      data: result,
    })
  }
)

export const meController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required")
    }

    const result = await authService.getMe(req.user.id)

    return sendSuccess(res, {
      statusCode: 200,
      message: "Authenticated profile fetched",
      data: result,
    })
  }
)

export const logoutController = asyncHandler(
  async (_req: Request, res: Response) => {
    res.clearCookie(ACCESS_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
    })

    return sendSuccess(res, {
      statusCode: 200,
      message: "Signed out successfully",
      data: null,
    })
  }
)
