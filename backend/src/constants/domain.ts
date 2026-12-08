export const MAX_AWARD_CATEGORIES = 2

export const USER_ROLES = ["customer", "admin"] as const
export type UserRole = (typeof USER_ROLES)[number]

export const AGE_GROUPS = ["8-17", "18-25", "26-35", "36-50", "51+"] as const
export type AgeGroup = (typeof AGE_GROUPS)[number]

export const AWARD_TRACKS = [
  "Technology & Innovation",
  "Arts & Culture",
  "Social Impact",
  "Leadership & Business",
  "Youth & Emerging",
] as const
export type AwardTrack = (typeof AWARD_TRACKS)[number]

export const NOMINATION_TYPES = ["self", "someone_else"] as const
export type NominationType = (typeof NOMINATION_TYPES)[number]

export const NOMINATION_STATUSES = [
  "Pending",
  "Accepted",
  "Rejected",
] as const
export type NominationStatus = (typeof NOMINATION_STATUSES)[number]

export const GUARDIAN_RELATIONSHIPS = ["Parent", "Legal Guardian"] as const
export type GuardianRelationship = (typeof GUARDIAN_RELATIONSHIPS)[number]
