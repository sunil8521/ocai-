export type AgeGroup = "8-17" | "18-25" | "26-35" | "36-50" | "51+"

export type AwardTrack =
  | "Technology & Innovation"
  | "Arts & Culture"
  | "Social Impact"
  | "Leadership & Business"
  | "Youth & Emerging"

export interface Award {
  id: string
  title: string
  slug: string
  track: AwardTrack
  description: string
  eligibilityCriteria: string[]
  eligibleAgeGroups: AgeGroup[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface AwardFilters {
  search?: string
  track?: AwardTrack | "all"
  ageGroup?: AgeGroup | "all"
  isActive?: "all" | "true" | "false"
  page?: number
  limit?: number
}

export interface CreateAwardInput {
  title: string
  track: AwardTrack
  description: string
  eligibilityCriteria: string[]
  eligibleAgeGroups: AgeGroup[]
  isActive: boolean
}

export type UpdateAwardInput = Partial<CreateAwardInput>
