import type { QueryFilter } from "mongoose"
import { Award, type AwardSchemaType } from "../../models/award.model.js"
import {
  Nomination,
  type NominationSchemaType,
} from "../../models/nomination.model.js"
import { User, type UserSchemaType } from "../../models/user.model.js"
import { ApiError } from "../../utils/ApiError.js"
import {
  buildPaginationMeta,
  parsePaginationParams,
} from "../../utils/pagination.js"
import { serializeUser } from "../auth/auth.service.js"
import { serializeAward } from "../awards/awards.service.js"
import { serializeNomination } from "../nominations/nominations.service.js"
import type {
  AdminAwardsQuery,
  AdminNominationsQuery,
  AdminUsersQuery,
  CreateAwardInput,
  UpdateAwardInput,
  UpdateNominationStatusInput,
} from "./admin.validation.js"

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const adminService = {
  async getDashboardStats() {
    const [
      totalUsers,
      totalNominations,
      pendingNominations,
      acceptedNominations,
      rejectedNominations,
      totalAwards,
      activeAwards,
      recentNominations,
    ] = await Promise.all([
      User.countDocuments(),
      Nomination.countDocuments(),
      Nomination.countDocuments({ status: "Pending" }),
      Nomination.countDocuments({ status: "Accepted" }),
      Nomination.countDocuments({ status: "Rejected" }),
      Award.countDocuments(),
      Award.countDocuments({ isActive: true }),
      Nomination.find()
        .populate("award", "title track slug")
        .populate("submittedBy", "fullName email mobileNumber")
        .populate("reviewedBy", "fullName email")
        .sort({ createdAt: -1 })
        .limit(5),
    ])

    return {
      stats: {
        totalUsers,
        totalNominations,
        pendingNominations,
        acceptedNominations,
        rejectedNominations,
        activeAwards,
        totalAwards,
      },
      recentNominations: recentNominations.map(serializeNomination),
    }
  },

  async listNominations(query: AdminNominationsQuery) {
    const { page, limit, skip } = parsePaginationParams(
      query.page,
      query.limit,
      10,
      100
    )

    const filter: QueryFilter<NominationSchemaType> = {}

    if (query.status) {
      filter.status = query.status
    }
    if (query.awardId) {
      filter.award = query.awardId
    }
    if (query.ageGroup) {
      filter.ageGroup = query.ageGroup
    }
    if (query.nominationType) {
      filter.nominationType = query.nominationType
    }
    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i")
      filter.$or = [
        { nominationId: pattern },
        { nomineeName: pattern },
        { nomineeEmail: pattern },
        { nomineeMobile: pattern },
      ]
    }

    const [nominations, total] = await Promise.all([
      Nomination.find(filter)
        .populate("award", "title track slug")
        .populate("submittedBy", "fullName email mobileNumber")
        .populate("reviewedBy", "fullName email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Nomination.countDocuments(filter),
    ])

    return {
      nominations: nominations.map(serializeNomination),
      meta: buildPaginationMeta(page, limit, total),
    }
  },

  async updateNominationStatus(
    id: string,
    adminUserId: string,
    input: UpdateNominationStatusInput
  ) {
    const nomination = await Nomination.findById(id)
    if (!nomination) {
      throw ApiError.notFound("Nomination not found", "NOMINATION_NOT_FOUND")
    }

    nomination.status = input.status
    nomination.adminRemarks = input.adminRemarks?.trim() ?? ""
    nomination.reviewedBy = adminUserId as unknown as typeof nomination.reviewedBy
    nomination.reviewedAt = new Date()

    await nomination.save()

    const populated = await Nomination.findById(nomination._id)
      .populate("award", "title track slug")
      .populate("submittedBy", "fullName email mobileNumber")
      .populate("reviewedBy", "fullName email")

    return serializeNomination(populated ?? nomination)
  },

  async listAwards(query: AdminAwardsQuery) {
    const { page, limit, skip } = parsePaginationParams(
      query.page,
      query.limit,
      10,
      100
    )

    const filter: QueryFilter<AwardSchemaType> = {}

    if (query.track) {
      filter.track = query.track
    }
    if (query.ageGroup) {
      filter.eligibleAgeGroups = query.ageGroup
    }
    if (query.isActive === "true") {
      filter.isActive = true
    } else if (query.isActive === "false") {
      filter.isActive = false
    }
    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i")
      filter.$or = [
        { title: pattern },
        { description: pattern },
        { eligibilityCriteria: pattern },
      ]
    }

    const [awards, total] = await Promise.all([
      Award.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Award.countDocuments(filter),
    ])

    return {
      awards: awards.map(serializeAward),
      meta: buildPaginationMeta(page, limit, total),
    }
  },

  async createAward(adminUserId: string, input: CreateAwardInput) {
    const slug = slugifyTitle(input.title)
    const existing = await Award.findOne({
      $or: [{ title: input.title }, { slug }],
    })
    if (existing) {
      throw ApiError.conflict(
        "An award category with this title already exists",
        "DUPLICATE_AWARD",
        [{ field: "title", message: "Award title already exists" }]
      )
    }

    const award = await Award.create({
      title: input.title,
      slug,
      track: input.track,
      description: input.description,
      eligibilityCriteria: input.eligibilityCriteria,
      eligibleAgeGroups: input.eligibleAgeGroups,
      isActive: input.isActive,
      createdBy: adminUserId,
      updatedBy: adminUserId,
    })

    return serializeAward(award)
  },

  async updateAward(
    id: string,
    adminUserId: string,
    input: UpdateAwardInput
  ) {
    const award = await Award.findById(id)
    if (!award) {
      throw ApiError.notFound("Award category not found", "AWARD_NOT_FOUND")
    }

    if (input.title !== undefined && input.title !== award.title) {
      const nextSlug = slugifyTitle(input.title)
      const duplicate = await Award.findOne({
        _id: { $ne: award._id },
        $or: [{ title: input.title }, { slug: nextSlug }],
      })
      if (duplicate) {
        throw ApiError.conflict(
          "An award category with this title already exists",
          "DUPLICATE_AWARD",
          [{ field: "title", message: "Award title already exists" }]
        )
      }
      award.title = input.title
      award.slug = nextSlug
    }

    if (input.track !== undefined) award.track = input.track
    if (input.description !== undefined) award.description = input.description
    if (input.eligibilityCriteria !== undefined) {
      award.eligibilityCriteria = input.eligibilityCriteria
    }
    if (input.eligibleAgeGroups !== undefined) {
      award.eligibleAgeGroups = input.eligibleAgeGroups
    }
    if (input.isActive !== undefined) award.isActive = input.isActive

    award.updatedBy = adminUserId as unknown as typeof award.updatedBy
    await award.save()

    return serializeAward(award)
  },

  async listUsers(query: AdminUsersQuery) {
    const { page, limit, skip } = parsePaginationParams(
      query.page,
      query.limit,
      10,
      100
    )

    const filter: QueryFilter<UserSchemaType> = {}

    if (query.role) {
      filter.role = query.role
    }
    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i")
      filter.$or = [
        { fullName: pattern },
        { email: pattern },
        { mobileNumber: pattern },
      ]
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ])

    const userIds = users.map((u) => u._id)
    const counts =
      userIds.length > 0
        ? await Nomination.aggregate<{ _id: string; count: number }>([
            { $match: { submittedBy: { $in: userIds } } },
            { $group: { _id: { $toString: "$submittedBy" }, count: { $sum: 1 } } },
          ])
        : []

    const countMap = new Map(counts.map((item) => [item._id, item.count]))

    return {
      users: users.map((user) => ({
        ...serializeUser(user),
        nominationCount: countMap.get(user._id.toString()) ?? 0,
      })),
      meta: buildPaginationMeta(page, limit, total),
    }
  },

  async getUserDetail(userId: string) {
    const user = await User.findById(userId)
    if (!user) {
      throw ApiError.notFound("User not found", "USER_NOT_FOUND")
    }

    const nominations = await Nomination.find({ submittedBy: user._id })
      .populate("award", "title track slug")
      .populate("reviewedBy", "fullName email")
      .sort({ createdAt: -1 })

    return {
      user: {
        ...serializeUser(user),
        nominationCount: nominations.length,
      },
      nominations: nominations.map(serializeNomination),
    }
  },
}
