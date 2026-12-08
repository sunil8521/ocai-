import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose"
import { AGE_GROUPS, AWARD_TRACKS } from "../constants/domain.js"

const awardSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    track: {
      type: String,
      enum: AWARD_TRACKS,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },
    eligibilityCriteria: {
      type: [String],
      required: true,
      validate: {
        validator: (items: string[]) =>
          Array.isArray(items) &&
          items.length >= 1 &&
          items.every((item) => item.trim().length >= 5),
        message: "At least one eligibility criterion (min 5 chars) is required",
      },
    },
    eligibleAgeGroups: {
      type: [String],
      enum: AGE_GROUPS,
      default: () => [...AGE_GROUPS],
      validate: {
        validator: (items: string[]) => Array.isArray(items) && items.length >= 1,
        message: "At least one eligible age group is required",
      },
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

awardSchema.index({ isActive: 1, track: 1, createdAt: -1 })

export type AwardSchemaType = InferSchemaType<typeof awardSchema>
export type AwardDocument = HydratedDocument<AwardSchemaType>

export const Award = mongoose.model<AwardSchemaType>("Award", awardSchema)
