import bcrypt from "bcryptjs"
import request from "supertest"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { createApp } from "../../app.js"
import { Award } from "../../models/award.model.js"
import { User } from "../../models/user.model.js"
import { signAccessToken } from "../../utils/jwt.js"
import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "../setup.js"

const app = createApp()

async function createTestUser(
  role: "customer" | "admin",
  email: string,
  mobileNumber: string
) {
  const passwordHash = await bcrypt.hash("Pass@2026", 8)
  const user = await User.create({
    fullName: role === "admin" ? "Test Admin" : "Test Customer",
    email,
    mobileNumber,
    passwordHash,
    role,
    isActive: true,
  })
  const token = signAccessToken({
    sub: user._id.toString(),
    role: user.role,
  })
  return { user, token }
}

async function createTestAward(
  title: string,
  slug: string,
  options?: {
    isActive?: boolean
    eligibleAgeGroups?: ("8-17" | "18-25" | "26-35" | "36-50" | "51+")[]
  }
) {
  return Award.create({
    title,
    slug,
    track: "Technology & Innovation",
    description:
      "Recognizes builders advancing practical civic software and reliable tools.",
    eligibilityCriteria: [
      "Documented open innovation within the last twelve months",
      "Public profile link provided for verification",
    ],
    eligibleAgeGroups: options?.eligibleAgeGroups ?? [
      "8-17",
      "18-25",
      "26-35",
      "36-50",
      "51+",
    ],
    isActive: options?.isActive ?? true,
  })
}

const VALID_BIO =
  "Developed a neighborhood water-quality monitoring sensor kit with open telemetry dashboards for community science clubs."

describe("Awards & Customer Nominations Integration Tests", () => {
  beforeAll(async () => {
    await startTestDatabase()
  })

  beforeEach(async () => {
    await clearTestDatabase()
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  it("lists only active awards publicly and fetches by id or slug", async () => {
    const activeAward = await createTestAward(
      "Active Tech Award",
      "active-tech-award"
    )
    const inactiveAward = await createTestAward(
      "Closed Heritage Award",
      "closed-heritage-award",
      { isActive: false }
    )

    const listRes = await request(app).get("/api/awards")
    expect(listRes.status).toBe(200)
    expect(listRes.body.data.awards).toHaveLength(1)
    expect(listRes.body.data.awards[0].slug).toBe("active-tech-award")

    const byIdRes = await request(app).get(`/api/awards/${activeAward._id}`)
    expect(byIdRes.status).toBe(200)
    expect(byIdRes.body.data.award.title).toBe("Active Tech Award")

    const bySlugRes = await request(app).get(
      `/api/awards/${activeAward.slug}`
    )
    expect(bySlugRes.status).toBe(200)

    const inactiveDetailRes = await request(app).get(
      `/api/awards/${inactiveAward._id}`
    )
    expect(inactiveDetailRes.status).toBe(404)
  })

  it("blocks unauthenticated and admin users from customer nomination endpoints", async () => {
    const award = await createTestAward("Open Award", "open-award")
    const { token: adminToken } = await createTestUser(
      "admin",
      "admin.nomtest@ocaiawards.example",
      "+919111111111"
    )

    const unauthPost = await request(app).post("/api/nominations").send({})
    expect(unauthPost.status).toBe(401)

    const adminPost = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        awardId: award._id.toString(),
        nominationType: "self",
        nomineeName: "Admin User",
        ageGroup: "26-35",
        nomineeMobile: "+919111111111",
        nomineeEmail: "admin.nomtest@ocaiawards.example",
        socialProfileUrl: "https://example.org/admin",
        biography: VALID_BIO,
      })
    expect(adminPost.status).toBe(403)
  })

  it("enforces mandatory guardian info for ages 8-17, age eligibility, and inactive award protection", async () => {
    const { token } = await createTestUser(
      "customer",
      "cust1@ocaiawards.example",
      "+919111111112"
    )
    const adultOnlyAward = await createTestAward(
      "Adult Leadership Award",
      "adult-leadership-award",
      { eligibleAgeGroups: ["18-25", "26-35", "36-50", "51+"] }
    )
    const youthAward = await createTestAward(
      "Youth Innovation Award",
      "youth-innovation-award"
    )
    const inactiveAward = await createTestAward(
      "Archived Award",
      "archived-award",
      { isActive: false }
    )

    // Missing guardian for 8-17
    const missingGuardian = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token}`)
      .send({
        awardId: youthAward._id.toString(),
        nominationType: "someone_else",
        nomineeName: "Diya Sen",
        ageGroup: "8-17",
        nomineeMobile: "+919111111201",
        nomineeEmail: "diya.sen@ocaiawards.example",
        socialProfileUrl: "https://example.org/diya",
        biography: VALID_BIO,
      })
    expect(missingGuardian.status).toBe(400)

    // Ineligible ageGroup for adult-only award
    const ineligibleAge = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token}`)
      .send({
        awardId: adultOnlyAward._id.toString(),
        nominationType: "someone_else",
        nomineeName: "Diya Sen",
        ageGroup: "8-17",
        nomineeMobile: "+919111111201",
        nomineeEmail: "diya.sen@ocaiawards.example",
        socialProfileUrl: "https://example.org/diya",
        biography: VALID_BIO,
        guardianInfo: {
          fullName: "Meera Sen",
          relationship: "Parent",
          mobileNumber: "+919111111202",
          email: "meera.sen@ocaiawards.example",
        },
      })
    expect(ineligibleAge.status).toBe(400)

    // Inactive award
    const inactiveRes = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token}`)
      .send({
        awardId: inactiveAward._id.toString(),
        nominationType: "self",
        nomineeName: "Aarav Rao",
        ageGroup: "26-35",
        nomineeMobile: "+919111111203",
        nomineeEmail: "aarav.rao@ocaiawards.example",
        socialProfileUrl: "https://example.org/aarav",
        biography: VALID_BIO,
      })
    expect(inactiveRes.status).toBe(400)

    // Valid 8-17 submission succeeds with generated tracking ID
    const validYouth = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token}`)
      .send({
        awardId: youthAward._id.toString(),
        nominationType: "someone_else",
        nomineeName: "Diya Sen",
        ageGroup: "8-17",
        nomineeMobile: "+919111111201",
        nomineeEmail: "diya.sen@ocaiawards.example",
        socialProfileUrl: "https://example.org/diya",
        biography: VALID_BIO,
        guardianInfo: {
          fullName: "Meera Sen",
          relationship: "Parent",
          mobileNumber: "+919111111202",
          email: "meera.sen@ocaiawards.example",
        },
      })
    expect(validYouth.status).toBe(201)
    expect(validYouth.body.data.nomination.nominationId).toBe("OCAI-2026-0001")
    expect(validYouth.body.data.nomination.status).toBe("Pending")
    expect(validYouth.body.data.nomination.guardianInfo.fullName).toBe(
      "Meera Sen"
    )

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`)
    expect(meRes.status).toBe(200)
    expect(meRes.body.data.quota.remainingCategories).toBe(1)
  })

  it("enforces max 2 award categories, duplicate user/nominee prevention, and atomic IDs", async () => {
    const { token: token1 } = await createTestUser(
      "customer",
      "user1@ocaiawards.example",
      "+919111111301"
    )
    const { token: token2 } = await createTestUser(
      "customer",
      "user2@ocaiawards.example",
      "+919111111302"
    )

    const award1 = await createTestAward("Award One", "award-one")
    const award2 = await createTestAward("Award Two", "award-two")
    const award3 = await createTestAward("Award Three", "award-three")

    // User 1 nominates in Award 1
    const first = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token1}`)
      .send({
        awardId: award1._id.toString(),
        nominationType: "someone_else",
        nomineeName: "Shared Nominee",
        ageGroup: "26-35",
        nomineeMobile: "+919111111401",
        nomineeEmail: "shared.nominee@ocaiawards.example",
        socialProfileUrl: "https://example.org/shared",
        biography: VALID_BIO,
      })
    expect(first.status).toBe(201)

    // User 1 tries nominating again in Award 1 -> 409
    const dupUserCategory = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token1}`)
      .send({
        awardId: award1._id.toString(),
        nominationType: "someone_else",
        nomineeName: "Other Nominee",
        ageGroup: "26-35",
        nomineeMobile: "+919111111402",
        nomineeEmail: "other.nominee@ocaiawards.example",
        socialProfileUrl: "https://example.org/other",
        biography: VALID_BIO,
      })
    expect(dupUserCategory.status).toBe(409)

    // User 2 tries nominating the SAME nomineeEmail in Award 1 -> 409
    const dupNominee = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token2}`)
      .send({
        awardId: award1._id.toString(),
        nominationType: "someone_else",
        nomineeName: "Shared Nominee",
        ageGroup: "26-35",
        nomineeMobile: "+919111111401",
        nomineeEmail: "shared.nominee@ocaiawards.example",
        socialProfileUrl: "https://example.org/shared",
        biography: VALID_BIO,
      })
    expect(dupNominee.status).toBe(409)

    // User 1 nominates in Award 2 (quota 2/2) -> 201
    const second = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token1}`)
      .send({
        awardId: award2._id.toString(),
        nominationType: "self",
        nomineeName: "User One",
        ageGroup: "26-35",
        nomineeMobile: "+919111111301",
        nomineeEmail: "user1@ocaiawards.example",
        socialProfileUrl: "https://example.org/user1",
        biography: VALID_BIO,
      })
    expect(second.status).toBe(201)

    const quotaCheck = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token1}`)
    expect(quotaCheck.status).toBe(200)
    expect(quotaCheck.body.data.quota).toEqual({
      usedCategories: 2,
      maxCategories: 2,
      remainingCategories: 0,
      nominatedAwardIds: expect.arrayContaining([
        award1._id.toString(),
        award2._id.toString(),
      ]),
    })

    // User 1 tries nominating in Award 3 -> 409 max categories reached
    const third = await request(app)
      .post("/api/nominations")
      .set("Authorization", `Bearer ${token1}`)
      .send({
        awardId: award3._id.toString(),
        nominationType: "self",
        nomineeName: "User One",
        ageGroup: "26-35",
        nomineeMobile: "+919111111301",
        nomineeEmail: "user1@ocaiawards.example",
        socialProfileUrl: "https://example.org/user1",
        biography: VALID_BIO,
      })
    expect(third.status).toBe(409)

    // Concurrent submissions by User 2 into Award 2 & Award 3 produce unique sequential tracking IDs
    const [concA, concB] = await Promise.all([
      request(app)
        .post("/api/nominations")
        .set("Authorization", `Bearer ${token2}`)
        .send({
          awardId: award2._id.toString(),
          nominationType: "self",
          nomineeName: "User Two",
          ageGroup: "26-35",
          nomineeMobile: "+919111111302",
          nomineeEmail: "user2@ocaiawards.example",
          socialProfileUrl: "https://example.org/user2",
          biography: VALID_BIO,
        }),
      request(app)
        .post("/api/nominations")
        .set("Authorization", `Bearer ${token2}`)
        .send({
          awardId: award3._id.toString(),
          nominationType: "someone_else",
          nomineeName: "Peer Nominee",
          ageGroup: "36-50",
          nomineeMobile: "+919111111499",
          nomineeEmail: "peer@ocaiawards.example",
          socialProfileUrl: "https://example.org/peer",
          biography: VALID_BIO,
        }),
    ])

    expect(concA.status).toBe(201)
    expect(concB.status).toBe(201)
    const idA = concA.body.data.nomination.nominationId as string
    const idB = concB.body.data.nomination.nominationId as string
    expect(idA).not.toBe(idB)
    expect(new Set([idA, idB])).toEqual(
      new Set(["OCAI-2026-0003", "OCAI-2026-0004"])
    )

    // GET /api/nominations/me returns User 1's 2 nominations + quota
    const myRes = await request(app)
      .get("/api/nominations/me")
      .set("Authorization", `Bearer ${token1}`)
    expect(myRes.status).toBe(200)
    expect(myRes.body.data.nominations).toHaveLength(2)
    expect(myRes.body.data.quota.remainingCategories).toBe(0)
  })
})
