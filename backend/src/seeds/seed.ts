import bcrypt from "bcryptjs"
import { connectDatabase, disconnectDatabase } from "../config/db.js"
import { Award } from "../models/award.model.js"
import { Counter } from "../models/counter.model.js"
import { Nomination } from "../models/nomination.model.js"
import { User } from "../models/user.model.js"
import { SEED_AWARDS, SEED_NOMINATIONS, SEED_USERS } from "./seedData.js"

const BCRYPT_SALT_ROUNDS = 10

async function runSeed() {
  const shouldReset = process.argv.includes("--reset")

  await connectDatabase()

  try {
    if (shouldReset) {
      await Promise.all([
        Nomination.deleteMany({}),
        Award.deleteMany({}),
        User.deleteMany({}),
        Counter.deleteMany({}),
      ])
      console.info("[seed] Cleared existing collections (--reset)")
    }

    const userMap = new Map<string, string>()
    let adminId: string | null = null

    for (const userSpec of SEED_USERS) {
      const existing = await User.findOne({ email: userSpec.email })
      if (existing) {
        userMap.set(userSpec.email, existing._id.toString())
        if (userSpec.role === "admin" && !adminId) {
          adminId = existing._id.toString()
        }
        continue
      }

      const passwordHash = await bcrypt.hash(
        userSpec.password,
        BCRYPT_SALT_ROUNDS
      )
      const created = await User.create({
        fullName: userSpec.fullName,
        email: userSpec.email,
        mobileNumber: userSpec.mobileNumber,
        passwordHash,
        role: userSpec.role,
        isActive: true,
      })

      userMap.set(userSpec.email, created._id.toString())
      if (userSpec.role === "admin" && !adminId) {
        adminId = created._id.toString()
      }
    }

    const awardMap = new Map<string, string>()
    const baseAwardDate = new Date("2026-01-10T09:00:00.000Z")

    for (let idx = 0; idx < SEED_AWARDS.length; idx++) {
      const awardSpec = SEED_AWARDS[idx]
      const createdTimestamp = new Date(
        baseAwardDate.getTime() + idx * 60_000
      )

      const existingAward = await Award.findOne({ slug: awardSpec.slug })
      if (existingAward) {
        awardMap.set(awardSpec.slug, existingAward._id.toString())
        continue
      }

      const created = await Award.create({
        title: awardSpec.title,
        slug: awardSpec.slug,
        track: awardSpec.track,
        description: awardSpec.description,
        eligibilityCriteria: awardSpec.eligibilityCriteria,
        eligibleAgeGroups: awardSpec.eligibleAgeGroups,
        isActive: awardSpec.isActive,
        createdBy: adminId,
        updatedBy: adminId,
        createdAt: createdTimestamp,
        updatedAt: createdTimestamp,
      })

      awardMap.set(awardSpec.slug, created._id.toString())
    }

    const nowMs = Date.now()
    let insertedNominations = 0

    for (const nomSpec of SEED_NOMINATIONS) {
      const existingNom = await Nomination.findOne({
        nominationId: nomSpec.nominationId,
      })
      if (existingNom) {
        continue
      }

      const submittedById = userMap.get(nomSpec.submittedByEmail)
      const awardId = awardMap.get(nomSpec.awardSlug)

      if (!submittedById || !awardId) {
        throw new Error(
          `Missing reference for seed nomination ${nomSpec.nominationId}`
        )
      }

      const createdAt = new Date(
        nowMs - nomSpec.daysAgoCreated * 24 * 60 * 60 * 1000
      )
      const isReviewed = nomSpec.status !== "Pending"

      await Nomination.create({
        nominationId: nomSpec.nominationId,
        submittedBy: submittedById,
        award: awardId,
        nominationType: nomSpec.nominationType,
        nomineeName: nomSpec.nomineeName,
        ageGroup: nomSpec.ageGroup,
        nomineeMobile: nomSpec.nomineeMobile,
        nomineeEmail: nomSpec.nomineeEmail,
        socialProfileUrl: nomSpec.socialProfileUrl,
        biography: nomSpec.biography,
        guardianInfo:
          nomSpec.ageGroup === "8-17" ? nomSpec.guardianInfo : undefined,
        status: nomSpec.status,
        adminRemarks: nomSpec.adminRemarks,
        reviewedBy: isReviewed ? adminId : null,
        reviewedAt: isReviewed
          ? new Date(createdAt.getTime() + 4 * 60 * 60 * 1000)
          : null,
        createdAt,
        updatedAt: createdAt,
      })

      insertedNominations++
    }

    await Counter.findOneAndUpdate(
      { _id: "nomination_2026" },
      { $max: { seq: SEED_NOMINATIONS.length } },
      { upsert: true, returnDocument: "after" }
    )

    console.info(
      `[seed] Seed completed: ${SEED_USERS.length} users, ${SEED_AWARDS.length} awards, ${SEED_NOMINATIONS.length} nominations (${insertedNominations} newly inserted).`
    )
  } finally {
    await disconnectDatabase()
  }
}

runSeed().catch((err) => {
  console.error("[seed] Failed:", err)
  process.exit(1)
})
