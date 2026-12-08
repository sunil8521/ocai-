import mongoose, { type QueryFilter } from "mongoose"
import { MAX_AWARD_CATEGORIES } from "../../constants/domain.js"
import { Award } from "../../models/award.model.js"
import {
  Nomination,
  type NominationDocument,
  type NominationSchemaType,
} from "../../models/nomination.model.js"
import { ApiError } from "../../utils/ApiError.js"
import { generateNextNominationId } from "../../utils/nominationId.js"
import {
  buildPaginationMeta,
  parsePaginationParams,
} from "../../utils/pagination.js"
import { getUserNominationQuota } from "../auth/auth.service.js"
import type {
  CreateNominationInput,
  MyNominationsQuery,
} from "./nominations.validation.js"

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

interface PopulatedAwardRef {
  _id: mongoose.Types.ObjectId
  title: string
  track: string
  slug?: string
}

interface PopulatedUserRef {
  _id: mongoose.Types.ObjectId
  fullName: string
  email: string
  mobileNumber?: string
}

function isPopulatedAward(val: unknown): val is PopulatedAwardRef {
  return (
    typeof val === "object" &&
    val !== null &&
    "_id" in val &&
    "title" in val &&
    "track" in val
  )
}

function isPopulatedUser(val: unknown): val is PopulatedUserRef {
  return (
    typeof val === "object" &&
    val !== null &&
    "_id" in val &&
    "fullName" in val &&
    "email" in val
  )
}

export function serializeNomination(nomination: NominationDocument) {
  const awardRaw = nomination.award as unknown
  const awardSummary = isPopulatedAward(awardRaw)
    ? {
        id: awardRaw._id.toString(),
        title: awardRaw.title,
        track: awardRaw.track,
        slug: awardRaw.slug,
      }
    : {
        id: String(awardRaw),
        title: "Award Category",
        track: "",
      }

  const submittedByRaw = nomination.submittedBy as unknown
  const submittedBy = isPopulatedUser(submittedByRaw)
    ? {
        id: submittedByRaw._id.toString(),
        fullName: submittedByRaw.fullName,
        email: submittedByRaw.email,
        mobileNumber: submittedByRaw.mobileNumber,
      }
    : String(submittedByRaw)

  const reviewedByRaw = nomination.reviewedBy as unknown
  const reviewedBy = isPopulatedUser(reviewedByRaw)
    ? {
        id: reviewedByRaw._id.toString(),
        fullName: reviewedByRaw.fullName,
        email: reviewedByRaw.email,
      }
    : null

  return {
    id: nomination._id.toString(),
    nominationId: nomination.nominationId,
    award: awardSummary,
    submittedBy,
    nominationType: nomination.nominationType,
    nomineeName: nomination.nomineeName,
    ageGroup: nomination.ageGroup,
    nomineeMobile: nomination.nomineeMobile,
    nomineeEmail: nomination.nomineeEmail,
    socialProfileUrl: nomination.socialProfileUrl,
    biography: nomination.biography,
    guardianInfo:
      nomination.ageGroup === "8-17" && nomination.guardianInfo
        ? {
            fullName: nomination.guardianInfo.fullName,
            relationship: nomination.guardianInfo.relationship,
            mobileNumber: nomination.guardianInfo.mobileNumber,
            email: nomination.guardianInfo.email,
          }
        : undefined,
    status: nomination.status,
    adminRemarks: nomination.adminRemarks ?? "",
    reviewedBy,
    reviewedAt: nomination.reviewedAt
      ? nomination.reviewedAt.toISOString()
      : null,
    createdAt: nomination.createdAt.toISOString(),
    updatedAt: nomination.updatedAt.toISOString(),
  }
}

export const nominationsService = {
  async submitNomination(userId: string, input: CreateNominationInput) {
    // 1. Validate award exists & is active
    const award = await Award.findById(input.awardId)
    if (!award) {
      throw ApiError.notFound("Award category not found", "AWARD_NOT_FOUND", [
        { field: "awardId", message: "Selected award category does not exist" },
      ])
    }
    if (!award.isActive) {
      throw ApiError.badRequest(
        "This award category is currently inactive and closed for nominations",
        "AWARD_INACTIVE",
        [
          {
            field: "awardId",
            message: "Selected award category is currently closed",
          },
        ]
      )
    }

    // 2. Validate eligible age group for this award
    if (!award.eligibleAgeGroups.includes(input.ageGroup)) {
      throw ApiError.badRequest(
        `Age group ${input.ageGroup} is not eligible for "${award.title}"`,
        "INELIGIBLE_AGE_GROUP",
        [
          {
            field: "ageGroup",
            message: `Eligible age groups: ${award.eligibleAgeGroups.join(", ")}`,
          },
        ]
      )
    }

    // 3. Enforce duplicate nomination prevention (Layer 1)
    const [existingSameUserCategory, existingNomineeInCategory, distinctAwardIds] =
      await Promise.all([
        Nomination.findOne({ submittedBy: userId, award: award._id }),
        Nomination.findOne({
          award: award._id,
          nomineeEmail: input.nomineeEmail,
        }),
        Nomination.distinct("award", { submittedBy: userId }),
      ])

    if (existingSameUserCategory) {
      throw ApiError.conflict(
        "You have already submitted a nomination in this award category",
        "DUPLICATE_USER_CATEGORY",
        [
          {
            field: "awardId",
            message: "You have already nominated in this category",
          },
        ]
      )
    }

    if (existingNomineeInCategory) {
      throw ApiError.conflict(
        "This nominee has already been nominated in this award category",
        "DUPLICATE_NOMINEE_IN_CATEGORY",
        [
          {
            field: "nomineeEmail",
            message:
              "A nomination with this nominee email already exists in this category",
          },
        ]
      )
    }

    // 4. Enforce max 2 distinct award categories per registered user
    const nominatedIds = distinctAwardIds.map((id) => id.toString())
    if (
      !nominatedIds.includes(award._id.toString()) &&
      nominatedIds.length >= MAX_AWARD_CATEGORIES
    ) {
      throw ApiError.conflict(
        `You can nominate in a maximum of ${MAX_AWARD_CATEGORIES} distinct award categories`,
        "MAX_CATEGORIES_REACHED",
        [
          {
            field: "awardId",
            message: `Maximum of ${MAX_AWARD_CATEGORIES} distinct award categories reached`,
          },
        ]
      )
    }

    // 5. Generate unique sequential Tracking ID atomically
    const nominationId = await generateNextNominationId()

    // 6. Persist strictly server-controlled status & conditional guardianInfo
    const created = await Nomination.create({
      nominationId,
      submittedBy: userId,
      award: award._id,
      nominationType: input.nominationType,
      nomineeName: input.nomineeName,
      ageGroup: input.ageGroup,
      nomineeMobile: input.nomineeMobile,
      nomineeEmail: input.nomineeEmail,
      socialProfileUrl: input.socialProfileUrl,
      biography: input.biography,
      guardianInfo: input.ageGroup === "8-17" ? input.guardianInfo : undefined,
      status: "Pending",
      adminRemarks: "",
    })

    const populated = await Nomination.findById(created._id).populate(
      "award",
      "title track slug"
    )

    return serializeNomination(populated ?? created)
  },

  async listMyNominations(userId: string, query: MyNominationsQuery) {
    const { page, limit, skip } = parsePaginationParams(
      query.page,
      query.limit,
      10,
      100
    )

    const filter: QueryFilter<NominationSchemaType> = { submittedBy: userId }

    if (query.status) {
      filter.status = query.status
    }

    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i")
      filter.$or = [
        { nominationId: pattern },
        { nomineeName: pattern },
        { nomineeEmail: pattern },
      ]
    }

    const [nominations, total, quota] = await Promise.all([
      Nomination.find(filter)
        .populate("award", "title track slug")
        .populate("reviewedBy", "fullName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Nomination.countDocuments(filter),
      getUserNominationQuota(userId),
    ])

    return {
      nominations: nominations.map(serializeNomination),
      quota,
      meta: buildPaginationMeta(page, limit, total),
    }
  },
}
