import type { AgeGroup, AwardTrack } from "@/types/award"
import type {
  GuardianRelationship,
  NominationStatus,
  NominationType,
} from "@/types/nomination"

export const MAX_AWARD_CATEGORIES = 2

export const AGE_GROUPS: readonly { value: AgeGroup; label: string }[] = [
  { value: "8-17", label: "8–17 Years (Youth / Guardian Required)" },
  { value: "18-25", label: "18–25 Years" },
  { value: "26-35", label: "26–35 Years" },
  { value: "36-50", label: "36–50 Years" },
  { value: "51+", label: "51+ Years" },
] as const

export const AWARD_TRACKS: readonly AwardTrack[] = [
  "Technology & Innovation",
  "Arts & Culture",
  "Social Impact",
  "Leadership & Business",
  "Youth & Emerging",
] as const

export const NOMINATION_STATUSES: readonly NominationStatus[] = [
  "Pending",
  "Accepted",
  "Rejected",
] as const

export const NOMINATION_TYPES: readonly {
  value: NominationType
  label: string
  description: string
}[] = [
  {
    value: "self",
    label: "Nominate Myself",
    description: "Submit your own achievements and profile for consideration.",
  },
  {
    value: "someone_else",
    label: "Nominate Someone Else",
    description: "Recognize an inspiring peer, mentor, creator, or young innovator.",
  },
] as const

export const GUARDIAN_RELATIONSHIPS: readonly GuardianRelationship[] = [
  "Parent",
  "Legal Guardian",
] as const
