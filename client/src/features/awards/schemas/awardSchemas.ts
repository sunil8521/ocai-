import { z } from "zod"
import { AGE_GROUPS, AWARD_TRACKS } from "@/lib/constants"
import type { AgeGroup, AwardTrack } from "@/types/award"

const trackValues = AWARD_TRACKS as unknown as [AwardTrack, ...AwardTrack[]]
const ageGroupValues = AGE_GROUPS.map((g) => g.value) as [
  AgeGroup,
  ...AgeGroup[],
]

export const awardFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Award title must be at least 3 characters")
    .max(120, "Award title cannot exceed 120 characters"),
  track: z.enum(trackValues, {
    message: "Please select an award track",
  }),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description cannot exceed 2000 characters"),
  eligibilityCriteria: z
    .array(
      z.object({
        value: z
          .string()
          .trim()
          .min(5, "Each criterion must be at least 5 characters")
          .max(300, "Each criterion cannot exceed 300 characters"),
      })
    )
    .min(1, "At least one eligibility criterion is required"),
  eligibleAgeGroups: z
    .array(z.enum(ageGroupValues))
    .min(1, "Select at least one eligible age group"),
  isActive: z.boolean(),
})

export type AwardFormValues = z.infer<typeof awardFormSchema>
