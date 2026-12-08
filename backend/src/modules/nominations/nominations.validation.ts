import mongoose from "mongoose"
import { z } from "zod"
import {
  AGE_GROUPS,
  GUARDIAN_RELATIONSHIPS,
  NOMINATION_STATUSES,
  NOMINATION_TYPES,
} from "../../constants/domain.js"

const mobileRegex = /^\+?[0-9]{10,15}$/

export const createNominationSchema = z
  .object({
    awardId: z
      .string()
      .trim()
      .refine((val) => mongoose.isValidObjectId(val), {
        message: "Invalid award category identifier",
      }),
    nominationType: z.enum(NOMINATION_TYPES, {
      message: "Nomination type must be 'self' or 'someone_else'",
    }),
    nomineeName: z
      .string()
      .trim()
      .min(2, "Nominee name must be at least 2 characters")
      .max(100, "Nominee name cannot exceed 100 characters"),
    ageGroup: z.enum(AGE_GROUPS, {
      message: "Please select a valid age group",
    }),
    nomineeMobile: z
      .string()
      .trim()
      .regex(mobileRegex, "Enter a valid mobile number (10–15 digits)"),
    nomineeEmail: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid nominee email address"),
    socialProfileUrl: z
      .string()
      .trim()
      .url("Enter a valid social media URL")
      .refine(
        (val) => val.startsWith("https://") || val.startsWith("http://"),
        "URL must begin with https:// or http://"
      ),
    biography: z
      .string()
      .trim()
      .min(30, "Biography must be at least 30 characters")
      .max(2000, "Biography cannot exceed 2000 characters"),
    guardianInfo: z
      .object({
        fullName: z.string().trim(),
        relationship: z.enum(GUARDIAN_RELATIONSHIPS),
        mobileNumber: z.string().trim(),
        email: z.string().trim().toLowerCase(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.ageGroup !== "8-17") {
      return
    }
    const g = data.guardianInfo
    if (!g || g.fullName.length < 2 || g.fullName.length > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "fullName"],
        message: "Guardian full name (2–100 chars) is required for ages 8–17",
      })
    }
    if (!g || !GUARDIAN_RELATIONSHIPS.includes(g.relationship)) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "relationship"],
        message: "Guardian relationship must be Parent or Legal Guardian",
      })
    }
    if (!g || !mobileRegex.test(g.mobileNumber)) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "mobileNumber"],
        message: "Enter a valid guardian mobile number (10–15 digits)",
      })
    }
    if (!g || !z.string().email().safeParse(g.email).success) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "email"],
        message: "Enter a valid guardian email address",
      })
    }
  })

export type CreateNominationInput = z.infer<typeof createNominationSchema>

export const myNominationsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(NOMINATION_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export type MyNominationsQuery = z.infer<typeof myNominationsQuerySchema>
