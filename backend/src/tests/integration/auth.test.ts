import request from "supertest"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { createApp } from "../../app.js"
import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "../setup.js"

const app = createApp()

describe("Auth & Health API Integration Tests", () => {
  beforeAll(async () => {
    await startTestDatabase()
  })

  beforeEach(async () => {
    await clearTestDatabase()
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  it("returns 200 on GET /api/health with connected database", async () => {
    const res = await request(app).get("/api/health")

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.status).toBe("ok")
    expect(res.body.data.database).toBe("connected")
  })

  it("registers a customer, rejects duplicate email, logs in, and returns /me quota", async () => {
    const payload = {
      fullName: "Neha Kulkarni",
      email: "neha.kulkarni@ocaiawards.example",
      mobileNumber: "+919876543210",
      password: "Password123",
    }

    const regRes = await request(app).post("/api/auth/register").send(payload)
    expect(regRes.status).toBe(201)
    expect(regRes.body.success).toBe(true)
    expect(regRes.body.data.user.email).toBe(payload.email)
    expect(regRes.body.data.user.role).toBe("customer")
    expect(regRes.body.data.accessToken).toBeTypeOf("string")
    expect(regRes.body.data.quota).toBeUndefined()

    const dupRes = await request(app).post("/api/auth/register").send(payload)
    expect(dupRes.status).toBe(409)
    expect(dupRes.body.success).toBe(false)

    const loginRes = await request(app).post("/api/auth/login").send({
      email: payload.email,
      password: payload.password,
    })
    expect(loginRes.status).toBe(200)
    expect(loginRes.body.data.user.fullName).toBe(payload.fullName)
    const token = loginRes.body.data.accessToken as string

    const badLoginRes = await request(app).post("/api/auth/login").send({
      email: payload.email,
      password: "WrongPassword99",
    })
    expect(badLoginRes.status).toBe(401)

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`)
    expect(meRes.status).toBe(200)
    expect(meRes.body.data.user.email).toBe(payload.email)
    expect(meRes.body.data.quota).toEqual({
      usedCategories: 0,
      maxCategories: 2,
      remainingCategories: 2,
      nominatedAwardIds: [],
    })

    const unauthRes = await request(app).get("/api/auth/me")
    expect(unauthRes.status).toBe(401)

    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${token}`)
    expect(logoutRes.status).toBe(200)
  })

  it("authenticates /api/auth/me via HttpOnly cookie and clears session on logout", async () => {
    const agent = request.agent(app)
    const payload = {
      fullName: "Cookie Session User",
      email: "cookie.user@ocaiawards.example",
      mobileNumber: "+919000000099",
      password: "Password123",
    }

    const regRes = await agent.post("/api/auth/register").send(payload)
    expect(regRes.status).toBe(201)
    const setCookieHeader = regRes.headers["set-cookie"] as unknown as string[]
    expect(setCookieHeader?.some((c) => c.includes("ocai_access_token="))).toBe(
      true
    )
    expect(setCookieHeader?.some((c) => c.includes("HttpOnly"))).toBe(true)

    const meWithCookie = await agent.get("/api/auth/me")
    expect(meWithCookie.status).toBe(200)
    expect(meWithCookie.body.data.user.email).toBe(payload.email)

    const logoutRes = await agent.post("/api/auth/logout")
    expect(logoutRes.status).toBe(200)

    const meAfterLogout = await agent.get("/api/auth/me")
    expect(meAfterLogout.status).toBe(401)
  })
})
