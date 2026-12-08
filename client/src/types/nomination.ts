import type { AgeGroup } from "./award"

export type NominationType = "self" | "someone_else"
export type NominationStatus = "Pending" | "Accepted" | "Rejected"
export type GuardianRelationship = "Parent" | "Legal Guardian"

export interface GuardianInfo {
  fullName: string
  relationship: GuardianRelationship
  mobileNumber: string
  email: string
}

export interface NominationAwardSummary {
  id: string
  title: string
  track: string
  slug?: string
}

export interface NominationSubmitterSummary {
  id: string
  fullName: string
  email: string
  mobileNumber?: string
}

export interface Nomination {
  id: string
  nominationId: string
  award: NominationAwardSummary
  submittedBy: string | NominationSubmitterSummary
  nominationType: NominationType
  nomineeName: string
  ageGroup: AgeGroup
  nomineeMobile: string
  nomineeEmail: string
  socialProfileUrl: string
  biography: string
  guardianInfo?: GuardianInfo
  status: NominationStatus
  adminRemarks?: string
  reviewedBy?: { id: string; fullName: string; email: string } | null
  reviewedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateNominationInput {
  awardId: string
  nominationType: NominationType
  nomineeName: string
  ageGroup: AgeGroup
  nomineeMobile: string
  nomineeEmail: string
  socialProfileUrl: string
  biography: string
  guardianInfo?: GuardianInfo
}

export interface NominationFilters {
  search?: string
  status?: NominationStatus | "all"
  awardId?: string
  ageGroup?: AgeGroup | "all"
  nominationType?: NominationType | "all"
  page?: number
  limit?: number
}
