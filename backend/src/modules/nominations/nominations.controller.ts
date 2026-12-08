import type { Request, Response } from "express"
import { ApiError } from "../../utils/ApiError.js"
import { sendSuccess } from "../../utils/ApiResponse.js"
import { asyncHandler } from "../../utils/asyncHandler.js"
import { nominationsService } from "./nominations.service.js"
import type {
  CreateNominationInput,
  MyNominationsQuery,
} from "./nominations.validation.js"

export const submitNominationController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required")
    }

    const payload = req.body as CreateNominationInput
    const nomination = await nominationsService.submitNomination(
      req.user.id,
      payload
    )

    return sendSuccess(res, {
      statusCode: 201,
      message: "Nomination submitted successfully",
      data: { nomination },
    })
  }
)

export const listMyNominationsController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required")
    }

    const query = res.locals.validated?.query as MyNominationsQuery
    const result = await nominationsService.listMyNominations(
      req.user.id,
      query
    )

    return sendSuccess(res, {
      statusCode: 200,
      message: "Your nominations fetched successfully",
      data: {
        nominations: result.nominations,
        quota: result.quota,
      },
      meta: result.meta,
    })
  }
)
