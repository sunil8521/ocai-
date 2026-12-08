import { z } from "zod"
import { AGE_GROUPS, AWARD_TRACKS } from "../../constants/domain.js"

export const listAwardsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  track: z.enum(AWARD_TRACKS).optional(),
  ageGroup: z.enum(AGE_GROUPS).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(9),
})

export type ListAwardsQuery = z.infer<typeof listAwardsQuerySchema>

export const awardIdParamSchema = z.object({
  id: z.string().trim().min(1, "Award identifier is required"),
})
