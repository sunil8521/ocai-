import mongoose from "mongoose"
import { z } from "zod"
import {
  AGE_GROUPS,
  AWARD_TRACKS,
  NOMINATION_STATUSES,
  NOMINATION_TYPES,
  USER_ROLES,
} from "../../constants/domain.js"

export const mongoIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .refine((val) => mongoose.isValidObjectId(val), {
      message: "Invalid resource identifier",
    }),
})

export const adminNominationsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(NOMINATION_STATUSES).optional(),
  awardId: z
    .string()
    .trim()
    .refine((val) => mongoose.isValidObjectId(val), {
      message: "Invalid award identifier",
    })
    .optional(),
  ageGroup: z.enum(AGE_GROUPS).optional(),
  nominationType: z.enum(NOMINATION_TYPES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export type AdminNominationsQuery = z.infer<typeof adminNominationsQuerySchema>

export const updateNominationStatusSchema = z
  .object({
    status: z.enum(["Accepted", "Rejected"], {
      message: "Status must be 'Accepted' or 'Rejected'",
    }),
    adminRemarks: z
      .string()
      .trim()
      .max(1000, "Admin remarks cannot exceed 1000 characters")
      .optional()
      .default(""),
  })
  .superRefine((data, ctx) => {
    if (data.status === "Rejected" && data.adminRemarks.trim().length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["adminRemarks"],
        message: "Admin remarks (min 5 characters) are required when rejecting",
      })
    }
  })

export type UpdateNominationStatusInput = z.infer<
  typeof updateNominationStatusSchema
>

export const adminAwardsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  track: z.enum(AWARD_TRACKS).optional(),
  ageGroup: z.enum(AGE_GROUPS).optional(),
  isActive: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export type AdminAwardsQuery = z.infer<typeof adminAwardsQuerySchema>

export const createAwardSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Award title must be at least 3 characters")
    .max(120, "Award title cannot exceed 120 characters"),
  track: z.enum(AWARD_TRACKS, {
    message: "Please select a valid award track",
  }),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description cannot exceed 2000 characters"),
  eligibilityCriteria: z
    .array(
      z
        .string()
        .trim()
        .min(5, "Each eligibility criterion must be at least 5 characters")
        .max(300, "Each eligibility criterion cannot exceed 300 characters")
    )
    .min(1, "At least one eligibility criterion is required"),
  eligibleAgeGroups: z
    .array(z.enum(AGE_GROUPS))
    .min(1, "Select at least one eligible age group")
    .default([...AGE_GROUPS]),
  isActive: z.boolean().default(true),
})

export type CreateAwardInput = z.infer<typeof createAwardSchema>

export const updateAwardSchema = createAwardSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  })

export type UpdateAwardInput = z.infer<typeof updateAwardSchema>

export const adminUsersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export type AdminUsersQuery = z.infer<typeof adminUsersQuerySchema>
