import bcrypt from "bcryptjs"
import { env } from "../../config/env.js"
import { MAX_AWARD_CATEGORIES } from "../../constants/domain.js"
import { Nomination } from "../../models/nomination.model.js"
import { User, type UserDocument } from "../../models/user.model.js"
import { ApiError } from "../../utils/ApiError.js"
import { signAccessToken } from "../../utils/jwt.js"
import type { LoginInput, RegisterInput } from "./auth.validation.js"

export function serializeUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    mobileNumber: user.mobileNumber,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  }
}

export async function getUserNominationQuota(userId: string) {
  const distinctAwardIds = await Nomination.distinct("award", {
    submittedBy: userId,
  })
  const nominatedAwardIds = distinctAwardIds.map((id) => id.toString())
  const usedCategories = nominatedAwardIds.length
  const remainingCategories = Math.max(
    MAX_AWARD_CATEGORIES - usedCategories,
    0
  )

  return {
    usedCategories,
    maxCategories: MAX_AWARD_CATEGORIES,
    remainingCategories,
    nominatedAwardIds,
  }
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await User.findOne({ email: input.email })
    if (existing) {
      throw ApiError.conflict(
        "An account with this email address already exists",
        "DUPLICATE_EMAIL",
        [{ field: "email", message: "Email address is already registered" }]
      )
    }

    const passwordHash = await bcrypt.hash(
      input.password,
      env.BCRYPT_SALT_ROUNDS
    )

    // Public registration always creates a customer account
    const user = await User.create({
      fullName: input.fullName,
      email: input.email,
      mobileNumber: input.mobileNumber,
      passwordHash,
      role: "customer",
    })

    const accessToken = signAccessToken({
      sub: user._id.toString(),
      role: user.role,
    })

    return {
      user: serializeUser(user),
      accessToken,
    }
  },

  async login(input: LoginInput) {
    const user = await User.findOne({ email: input.email }).select(
      "+passwordHash"
    )
    if (!user) {
      throw ApiError.unauthorized(
        "Invalid email or password",
        "INVALID_CREDENTIALS"
      )
    }

    if (!user.isActive) {
      throw ApiError.forbidden(
        "Your account has been deactivated. Contact support.",
        "ACCOUNT_INACTIVE"
      )
    }

    const isPasswordValid = await bcrypt.compare(
      input.password,
      user.passwordHash
    )
    if (!isPasswordValid) {
      throw ApiError.unauthorized(
        "Invalid email or password",
        "INVALID_CREDENTIALS"
      )
    }

    const accessToken = signAccessToken({
      sub: user._id.toString(),
      role: user.role,
    })

    return {
      user: serializeUser(user),
      accessToken,
    }
  },

  async getMe(userId: string) {
    const user = await User.findById(userId)
    if (!user) {
      throw ApiError.unauthorized("User account no longer exists")
    }

    const quota = await getUserNominationQuota(userId)

    return {
      user: serializeUser(user),
      quota,
    }
  },
}
