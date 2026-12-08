import mongoose, { type QueryFilter } from "mongoose"
import { Award, type AwardDocument, type AwardSchemaType } from "../../models/award.model.js"
import { ApiError } from "../../utils/ApiError.js"
import {
  buildPaginationMeta,
  parsePaginationParams,
} from "../../utils/pagination.js"
import type { ListAwardsQuery } from "./awards.validation.js"

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function serializeAward(award: AwardDocument) {
  return {
    id: award._id.toString(),
    title: award.title,
    slug: award.slug,
    track: award.track,
    description: award.description,
    eligibilityCriteria: award.eligibilityCriteria,
    eligibleAgeGroups: award.eligibleAgeGroups,
    isActive: award.isActive,
    createdAt: award.createdAt.toISOString(),
    updatedAt: award.updatedAt.toISOString(),
  }
}

export const awardsService = {
  async listPublicAwards(query: ListAwardsQuery) {
    const { page, limit, skip } = parsePaginationParams(
      query.page,
      query.limit,
      9,
      100
    )

    const filter: QueryFilter<AwardSchemaType> = { isActive: true }

    if (query.track) {
      filter.track = query.track
    }

    if (query.ageGroup) {
      filter.eligibleAgeGroups = query.ageGroup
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
      Award.find(filter)
        .sort({ createdAt: 1, title: 1 })
        .skip(skip)
        .limit(limit),
      Award.countDocuments(filter),
    ])

    return {
      awards: awards.map(serializeAward),
      meta: buildPaginationMeta(page, limit, total),
    }
  },

  async getPublicAwardById(idOrSlug: string) {
    const award = mongoose.isValidObjectId(idOrSlug)
      ? await Award.findOne({ _id: idOrSlug, isActive: true })
      : await Award.findOne({ slug: idOrSlug.toLowerCase(), isActive: true })

    if (!award) {
      throw ApiError.notFound("Award category not found", "AWARD_NOT_FOUND")
    }

    return serializeAward(award)
  },
}
