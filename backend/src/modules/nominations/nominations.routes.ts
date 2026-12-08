import { Router } from "express"
import { authenticate } from "../../middlewares/auth.middleware.js"
import { authorize } from "../../middlewares/role.middleware.js"
import { validate } from "../../middlewares/validate.middleware.js"
import {
  listMyNominationsController,
  submitNominationController,
} from "./nominations.controller.js"
import {
  createNominationSchema,
  myNominationsQuerySchema,
} from "./nominations.validation.js"

const nominationsRouter = Router()

nominationsRouter.use(authenticate, authorize("customer"))

nominationsRouter.post(
  "/",
  validate({ body: createNominationSchema }),
  submitNominationController
)

nominationsRouter.get(
  "/me",
  validate({ query: myNominationsQuerySchema }),
  listMyNominationsController
)

export { nominationsRouter }
