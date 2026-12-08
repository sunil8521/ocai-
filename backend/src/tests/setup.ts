import { MongoMemoryServer } from "mongodb-memory-server"
import mongoose from "mongoose"
import { connectDatabase, disconnectDatabase } from "../config/db.js"

let mongoServer: MongoMemoryServer | null = null

export async function startTestDatabase(): Promise<void> {
  process.env.NODE_ENV = "test"
  process.env.BCRYPT_SALT_ROUNDS = "8"

  mongoServer = await MongoMemoryServer.create()
  const uri = mongoServer.getUri()
  await connectDatabase(uri)
}

export async function clearTestDatabase(): Promise<void> {
  const collections = mongoose.connection.collections
  for (const collection of Object.values(collections)) {
    await collection.deleteMany({})
  }
}

export async function stopTestDatabase(): Promise<void> {
  await disconnectDatabase()
  if (mongoServer) {
    await mongoServer.stop()
    mongoServer = null
  }
}
