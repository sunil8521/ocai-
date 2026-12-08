import { Router } from "express"
import { validate } from "../../middlewares/validate.middleware.js"
import {
  getAwardByIdController,
  listAwardsController,
} from "./awards.controller.js"
import {
  awardIdParamSchema,
  listAwardsQuerySchema,
} from "./awards.validation.js"

const awardsRouter = Router()

awardsRouter.get(
  "/",
  validate({ query: listAwardsQuerySchema }),
  listAwardsController
)

awardsRouter.get(
  "/:id",
  validate({ params: awardIdParamSchema }),
  getAwardByIdController
)

export { awardsRouter }
