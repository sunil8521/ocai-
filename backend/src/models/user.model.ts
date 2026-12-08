import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose"
import { USER_ROLES } from "../constants/domain.js"

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobileNumber: {
      type: String,
      required: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "customer",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

userSchema.index({ role: 1, createdAt: -1 })

export type UserSchemaType = InferSchemaType<typeof userSchema>
export type UserDocument = HydratedDocument<UserSchemaType>

export const User = mongoose.model<UserSchemaType>("User", userSchema)
