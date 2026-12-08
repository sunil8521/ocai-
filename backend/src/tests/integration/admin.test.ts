import bcrypt from "bcryptjs"
import request from "supertest"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { createApp } from "../../app.js"
import { Award } from "../../models/award.model.js"
import { Nomination } from "../../models/nomination.model.js"
import { User } from "../../models/user.model.js"
import { signAccessToken } from "../../utils/jwt.js"
import {
  clearTestDatabase,
  startTestDatabase,
  stopTestDatabase,
} from "../setup.js"

const app = createApp()

describe("Admin Workflow Integration Tests", () => {
  beforeAll(async () => {
    await startTestDatabase()
  })

  beforeEach(async () => {
    await clearTestDatabase()
  })

  afterAll(async () => {
    await stopTestDatabase()
  })

  async function seedAdminFixture() {
    const hash = await bcrypt.hash("Pass@2026", 8)

    const admin = await User.create({
      fullName: "Panel Admin",
      email: "admin.panel@ocaiawards.example",
      mobileNumber: "+919222222001",
      passwordHash: hash,
      role: "admin",
      isActive: true,
    })

    const customer = await User.create({
      fullName: "Rohan Das",
      email: "rohan.das@ocaiawards.example",
      mobileNumber: "+919222222002",
      passwordHash: hash,
      role: "customer",
      isActive: true,
    })

    const award = await Award.create({
      title: "Community Impact Award",
      slug: "community-impact-award",
      track: "Social Impact",
      description:
        "Honors civic organizers strengthening education and local neighborhood sustainability.",
      eligibilityCriteria: [
        "Twelve months of active community work",
        "Verifiable local impact report",
      ],
      eligibleAgeGroups: ["18-25", "26-35", "36-50", "51+"],
      isActive: true,
      createdBy: admin._id,
      updatedBy: admin._id,
    })

    const nomination = await Nomination.create({
      nominationId: "OCAI-2026-0001",
      submittedBy: customer._id,
      award: award._id,
      nominationType: "self",
      nomineeName: "Rohan Das",
      ageGroup: "26-35",
      nomineeMobile: "+919222222002",
      nomineeEmail: "rohan.das@ocaiawards.example",
      socialProfileUrl: "https://example.org/rohan-das",
      biography:
        "Organized weekend STEM mentoring workshops and reading libraries for local municipal schools over three years.",
      status: "Pending",
      adminRemarks: "",
    })

    return {
      admin,
      customer,
      award,
      nomination,
      adminToken: signAccessToken({
        sub: admin._id.toString(),
        role: "admin",
      }),
      customerToken: signAccessToken({
        sub: customer._id.toString(),
        role: "customer",
      }),
    }
  }

  it("blocks customer tokens from /api/admin endpoints with 403", async () => {
    const { customerToken } = await seedAdminFixture()

    const res = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${customerToken}`)
    expect(res.status).toBe(403)
  })

  it("returns dashboard counts, filters nominations, and reviews nomination status with remarks", async () => {
    const { adminToken, nomination, award } = await seedAdminFixture()

    const dashRes = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${adminToken}`)
    expect(dashRes.status).toBe(200)
    expect(dashRes.body.data.stats).toEqual({
      totalUsers: 2,
      totalNominations: 1,
      pendingNominations: 1,
      acceptedNominations: 0,
      rejectedNominations: 0,
      activeAwards: 1,
      totalAwards: 1,
    })
    expect(dashRes.body.data.recentNominations).toHaveLength(1)

    const listRes = await request(app)
      .get(`/api/admin/nominations?status=Pending&awardId=${award._id}&search=OCAI-2026`)
      .set("Authorization", `Bearer ${adminToken}`)
    expect(listRes.status).toBe(200)
    expect(listRes.body.data.nominations).toHaveLength(1)

    // Reject without remarks fails with 400
    const badRejectRes = await request(app)
      .patch(`/api/admin/nominations/${nomination._id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "Rejected",
        adminRemarks: "ok",
      })
    expect(badRejectRes.status).toBe(400)

    // Accept with remarks succeeds with reviewedBy and reviewedAt populated
    const acceptRes = await request(app)
      .patch(`/api/admin/nominations/${nomination._id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "Accepted",
        adminRemarks: "Verified public mentoring records and local school reference.",
      })
    expect(acceptRes.status).toBe(200)
    expect(acceptRes.body.data.nomination.status).toBe("Accepted")
    expect(acceptRes.body.data.nomination.reviewedBy.email).toBe(
      "admin.panel@ocaiawards.example"
    )
    expect(acceptRes.body.data.nomination.reviewedAt).toBeTruthy()
  })

  it("creates, updates, toggles awards and returns registered users with nominations", async () => {
    const { adminToken, customer } = await seedAdminFixture()

    const createAwardRes = await request(app)
      .post("/api/admin/awards")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Open Source Educator Award",
        track: "Technology & Innovation",
        description:
          "Celebrates educators publishing accessible computer science tutorials and open learning kits.",
        eligibilityCriteria: [
          "Published open curriculum resources used by learners",
          "Public repository or educational showcase URL",
        ],
        eligibleAgeGroups: ["18-25", "26-35", "36-50"],
        isActive: true,
      })
    expect(createAwardRes.status).toBe(201)
    const createdId = createAwardRes.body.data.award.id as string
    expect(createAwardRes.body.data.award.slug).toBe(
      "open-source-educator-award"
    )

    const toggleRes = await request(app)
      .patch(`/api/admin/awards/${createdId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: false })
    expect(toggleRes.status).toBe(200)
    expect(toggleRes.body.data.award.isActive).toBe(false)

    const adminAwardsRes = await request(app)
      .get("/api/admin/awards?isActive=false")
      .set("Authorization", `Bearer ${adminToken}`)
    expect(adminAwardsRes.status).toBe(200)
    expect(adminAwardsRes.body.data.awards).toHaveLength(1)
    expect(adminAwardsRes.body.data.awards[0].slug).toBe(
      "open-source-educator-award"
    )

    const usersRes = await request(app)
      .get("/api/admin/users?role=customer")
      .set("Authorization", `Bearer ${adminToken}`)
    expect(usersRes.status).toBe(200)
    expect(usersRes.body.data.users).toHaveLength(1)
    expect(usersRes.body.data.users[0].nominationCount).toBe(1)

    const userDetailRes = await request(app)
      .get(`/api/admin/users/${customer._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
    expect(userDetailRes.status).toBe(200)
    expect(userDetailRes.body.data.user.email).toBe(
      "rohan.das@ocaiawards.example"
    )
    expect(userDetailRes.body.data.nominations).toHaveLength(1)
  })
})
