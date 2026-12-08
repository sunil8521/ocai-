import type { Request, Response } from "express"
import { ApiError } from "../../utils/ApiError.js"
import { sendSuccess } from "../../utils/ApiResponse.js"
import { asyncHandler } from "../../utils/asyncHandler.js"
import { adminService } from "./admin.service.js"
import type {
  AdminAwardsQuery,
  AdminNominationsQuery,
  AdminUsersQuery,
  CreateAwardInput,
  UpdateAwardInput,
  UpdateNominationStatusInput,
} from "./admin.validation.js"

export const getDashboardController = asyncHandler(
  async (_req: Request, res: Response) => {
    const result = await adminService.getDashboardStats()

    return sendSuccess(res, {
      statusCode: 200,
      message: "Admin dashboard statistics fetched successfully",
      data: result,
    })
  }
)

export const listAdminNominationsController = asyncHandler(
  async (_req: Request, res: Response) => {
    const query = res.locals.validated?.query as AdminNominationsQuery
    const result = await adminService.listNominations(query)

    return sendSuccess(res, {
      statusCode: 200,
      message: "All nominations fetched successfully",
      data: { nominations: result.nominations },
      meta: result.meta,
    })
  }
)

export const updateNominationStatusController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required")
    }

    const { id } = res.locals.validated?.params as { id: string }
    const payload = req.body as UpdateNominationStatusInput
    const nomination = await adminService.updateNominationStatus(
      id,
      req.user.id,
      payload
    )

    return sendSuccess(res, {
      statusCode: 200,
      message: `Nomination status updated to ${nomination.status}`,
      data: { nomination },
    })
  }
)

export const listAdminAwardsController = asyncHandler(
  async (_req: Request, res: Response) => {
    const query = res.locals.validated?.query as AdminAwardsQuery
    const result = await adminService.listAwards(query)

    return sendSuccess(res, {
      statusCode: 200,
      message: "Admin award categories fetched successfully",
      data: { awards: result.awards },
      meta: result.meta,
    })
  }
)

export const createAwardController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required")
    }

    const payload = req.body as CreateAwardInput
    const award = await adminService.createAward(req.user.id, payload)

    return sendSuccess(res, {
      statusCode: 201,
      message: "Award category created successfully",
      data: { award },
    })
  }
)

export const updateAwardController = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw ApiError.unauthorized("Authentication required")
    }

    const { id } = res.locals.validated?.params as { id: string }
    const payload = req.body as UpdateAwardInput
    const award = await adminService.updateAward(id, req.user.id, payload)

    return sendSuccess(res, {
      statusCode: 200,
      message: "Award category updated successfully",
      data: { award },
    })
  }
)

export const listAdminUsersController = asyncHandler(
  async (_req: Request, res: Response) => {
    const query = res.locals.validated?.query as AdminUsersQuery
    const result = await adminService.listUsers(query)

    return sendSuccess(res, {
      statusCode: 200,
      message: "Registered users fetched successfully",
      data: { users: result.users },
      meta: result.meta,
    })
  }
)

export const getAdminUserDetailController = asyncHandler(
  async (_req: Request, res: Response) => {
    const { id } = res.locals.validated?.params as { id: string }
    const result = await adminService.getUserDetail(id)

    return sendSuccess(res, {
      statusCode: 200,
      message: "User profile and nominations fetched successfully",
      data: result,
    })
  }
)
