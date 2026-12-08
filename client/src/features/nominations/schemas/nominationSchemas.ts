import { z } from "zod"
import { AGE_GROUPS, GUARDIAN_RELATIONSHIPS } from "@/lib/constants"
import type { AgeGroup } from "@/types/award"
import type { GuardianRelationship } from "@/types/nomination"

const ageGroupValues = AGE_GROUPS.map((g) => g.value) as [
  AgeGroup,
  ...AgeGroup[],
]
const guardianRelValues = GUARDIAN_RELATIONSHIPS as unknown as [
  GuardianRelationship,
  ...GuardianRelationship[],
]

const mobileRegex = /^\+?[0-9]{10,15}$/

export const nominationSchema = z
  .object({
    awardId: z.string().trim().min(1, "Please select an award category"),
    nominationType: z.enum(["self", "someone_else"]),
    nomineeName: z
      .string()
      .trim()
      .min(2, "Nominee name must be at least 2 characters")
      .max(100, "Nominee name cannot exceed 100 characters"),
    ageGroup: z.enum(ageGroupValues, {
      message: "Please select an age group",
    }),
    nomineeMobile: z
      .string()
      .trim()
      .regex(mobileRegex, "Enter a valid mobile number (10–15 digits)"),
    nomineeEmail: z
      .string()
      .trim()
      .min(1, "Nominee email is required")
      .email("Please enter a valid email address"),
    socialProfileUrl: z
      .string()
      .trim()
      .min(1, "Social media profile URL is required")
      .url("Enter a valid URL starting with https:// or http://")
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
        relationship: z.enum(guardianRelValues),
        mobileNumber: z.string().trim(),
        email: z.string().trim(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.ageGroup !== "8-17") {
      return
    }
    const g = data.guardianInfo
    if (!g || g.fullName.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "fullName"],
        message: "Guardian full name is required for nominees aged 8–17",
      })
    }
    if (!g || !guardianRelValues.includes(g.relationship)) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "relationship"],
        message: "Select guardian relationship",
      })
    }
    if (!g || !mobileRegex.test(g.mobileNumber.trim())) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "mobileNumber"],
        message: "Enter a valid guardian mobile number (10–15 digits)",
      })
    }
    if (
      !g ||
      !z.string().email().safeParse(g.email.trim()).success
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["guardianInfo", "email"],
        message: "Enter a valid guardian email address",
      })
    }
  })

export type NominationFormValues = z.infer<typeof nominationSchema>
