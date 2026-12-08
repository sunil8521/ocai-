import { Router } from "express"
import { authenticate } from "../../middlewares/auth.middleware.js"
import { authorize } from "../../middlewares/role.middleware.js"
import { validate } from "../../middlewares/validate.middleware.js"
import {
  createAwardController,
  getAdminUserDetailController,
  getDashboardController,
  listAdminAwardsController,
  listAdminNominationsController,
  listAdminUsersController,
  updateAwardController,
  updateNominationStatusController,
} from "./admin.controller.js"
import {
  adminAwardsQuerySchema,
  adminNominationsQuerySchema,
  adminUsersQuerySchema,
  createAwardSchema,
  mongoIdParamSchema,
  updateAwardSchema,
  updateNominationStatusSchema,
} from "./admin.validation.js"

const adminRouter = Router()

adminRouter.use(authenticate, authorize("admin"))

adminRouter.get("/dashboard", getDashboardController)

adminRouter.get(
  "/nominations",
  validate({ query: adminNominationsQuerySchema }),
  listAdminNominationsController
)

adminRouter.patch(
  "/nominations/:id/status",
  validate({
    params: mongoIdParamSchema,
    body: updateNominationStatusSchema,
  }),
  updateNominationStatusController
)

adminRouter.get(
  "/awards",
  validate({ query: adminAwardsQuerySchema }),
  listAdminAwardsController
)

adminRouter.post(
  "/awards",
  validate({ body: createAwardSchema }),
  createAwardController
)

adminRouter.patch(
  "/awards/:id",
  validate({
    params: mongoIdParamSchema,
    body: updateAwardSchema,
  }),
  updateAwardController
)

adminRouter.get(
  "/users",
  validate({ query: adminUsersQuerySchema }),
  listAdminUsersController
)

adminRouter.get(
  "/users/:id",
  validate({ params: mongoIdParamSchema }),
  getAdminUserDetailController
)

export { adminRouter }
