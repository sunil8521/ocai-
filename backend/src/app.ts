import cookieParser from "cookie-parser"
import cors from "cors"
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express"
import helmet from "helmet"
import mongoose from "mongoose"
import morgan from "morgan"
import swaggerUi from "swagger-ui-express"
import { env } from "./config/env.js"
import { openApiSpec } from "./config/openapi.js"
import { errorHandler } from "./middlewares/error.middleware.js"
import { notFoundHandler } from "./middlewares/notFound.middleware.js"
import { adminRouter } from "./modules/admin/admin.routes.js"
import { authRouter } from "./modules/auth/auth.routes.js"
import { awardsRouter } from "./modules/awards/awards.routes.js"
import { nominationsRouter } from "./modules/nominations/nominations.routes.js"
import { sendSuccess } from "./utils/ApiResponse.js"

export function createApp() {
  const app = express()
  app.set("trust proxy", 1)

  app.use(helmet())
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
      credentials: true,
    })
  )
  app.use(express.json({ limit: "1mb" }))
  app.use(cookieParser())

  if (env.NODE_ENV === "development") {
    app.use(morgan("dev"))
  }

  app.get("/api/health", (_req, res) => {
    const dbReadyState = mongoose.connection.readyState
    const dbStatus = dbReadyState === 1 ? "connected" : "disconnected"

    return sendSuccess(res, {
      statusCode: 200,
      message: "OCAI Awards 2026 API is running",
      data: {
        status: "ok",
        database: dbStatus,
        environment: env.NODE_ENV,
        timestamp: new Date().toISOString(),
      },
    })
  })

  app.use(
    "/api/docs",
    (_req: Request, res: Response, next: NextFunction) => {
      res.removeHeader("Content-Security-Policy")
      next()
    },
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec)
  )

  app.use("/api/auth", authRouter)
  app.use("/api/awards", awardsRouter)
  app.use("/api/nominations", nominationsRouter)
  app.use("/api/admin", adminRouter)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
