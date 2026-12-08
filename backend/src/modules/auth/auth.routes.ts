import { Router } from "express"
import { authenticate } from "../../middlewares/auth.middleware.js"
import { authRateLimiter } from "../../middlewares/rateLimit.middleware.js"
import { validate } from "../../middlewares/validate.middleware.js"
import {
  loginController,
  logoutController,
  meController,
  registerController,
} from "./auth.controller.js"
import { loginSchema, registerSchema } from "./auth.validation.js"

const authRouter = Router()

authRouter.post(
  "/register",
  authRateLimiter,
  validate({ body: registerSchema }),
  registerController
)

authRouter.post(
  "/login",
  authRateLimiter,
  validate({ body: loginSchema }),
  loginController
)

authRouter.get("/me", authenticate, meController)

authRouter.post("/logout", authenticate, logoutController)

export { authRouter }
