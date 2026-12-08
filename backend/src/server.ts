import { createApp } from "./app.js"
import { connectDatabase, disconnectDatabase } from "./config/db.js"
import { env } from "./config/env.js"

async function startServer() {
  await connectDatabase()
  console.log("MongoDB connected successfully")

  const app = createApp()
  const server = app.listen(env.PORT, env.HOST, () => {
    console.log(
      `OCAI Awards 2026 backend listening on http://${env.HOST}:${env.PORT} (${env.NODE_ENV})`
    )
  })

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}. Closing HTTP server and database...`)
    server.close(async () => {
      await disconnectDatabase()
      process.exit(0)
    })
  }

  process.on("SIGINT", () => void shutdown("SIGINT"))
  process.on("SIGTERM", () => void shutdown("SIGTERM"))
}

startServer().catch((err) => {
  console.error("Failed to start server:", err)
  process.exit(1)
})
