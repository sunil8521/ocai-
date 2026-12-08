import type { Request, Response } from "express"
import { sendSuccess } from "../../utils/ApiResponse.js"
import { asyncHandler } from "../../utils/asyncHandler.js"
import { awardsService } from "./awards.service.js"
import type { ListAwardsQuery } from "./awards.validation.js"

export const listAwardsController = asyncHandler(
  async (_req: Request, res: Response) => {
    const query = res.locals.validated?.query as ListAwardsQuery
    const result = await awardsService.listPublicAwards(query)

    return sendSuccess(res, {
      statusCode: 200,
      message: "Award categories fetched successfully",
      data: { awards: result.awards },
      meta: result.meta,
    })
  }
)

export const getAwardByIdController = asyncHandler(
  async (_req: Request, res: Response) => {
    const { id } = res.locals.validated?.params as { id: string }
    const award = await awardsService.getPublicAwardById(id)

    return sendSuccess(res, {
      statusCode: 200,
      message: "Award category fetched successfully",
      data: { award },
    })
  }
)
