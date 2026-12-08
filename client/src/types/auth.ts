export type UserRole = "customer" | "admin"

export interface AuthUser {
  id: string
  fullName: string
  email: string
  mobileNumber: string
  role: UserRole
  isActive: boolean
  createdAt?: string
}

export interface NominationQuota {
  usedCategories: number
  maxCategories: number
  remainingCategories: number
  nominatedAwardIds: string[]
}

export interface AuthSessionPayload {
  user: AuthUser
}

export interface AuthMePayload {
  user: AuthUser
  quota: NominationQuota
}
