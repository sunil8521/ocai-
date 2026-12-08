import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from "mongoose"
import {
  AGE_GROUPS,
  GUARDIAN_RELATIONSHIPS,
  NOMINATION_STATUSES,
  NOMINATION_TYPES,
} from "../constants/domain.js"

const guardianSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    relationship: {
      type: String,
      enum: GUARDIAN_RELATIONSHIPS,
      required: true,
    },
    mobileNumber: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  { _id: false }
)

const nominationSchema = new Schema(
  {
    nominationId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
    },
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    award: {
      type: Schema.Types.ObjectId,
      ref: "Award",
      required: true,
    },
    nominationType: {
      type: String,
      enum: NOMINATION_TYPES,
      required: true,
    },
    nomineeName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    ageGroup: {
      type: String,
      enum: AGE_GROUPS,
      required: true,
    },
    nomineeMobile: {
      type: String,
      required: true,
      trim: true,
    },
    nomineeEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    socialProfileUrl: {
      type: String,
      required: true,
      trim: true,
    },
    biography: {
      type: String,
      required: true,
      trim: true,
      minlength: 30,
      maxlength: 2000,
    },
    guardianInfo: {
      type: guardianSchema,
      required: function (this: { ageGroup: string }) {
        return this.ageGroup === "8-17"
      },
      default: undefined,
    },
    status: {
      type: String,
      enum: NOMINATION_STATUSES,
      default: "Pending",
      required: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
)

// Enforce duplicate prevention & fast query lookups
nominationSchema.index({ submittedBy: 1, award: 1 }, { unique: true })
nominationSchema.index({ award: 1, nomineeEmail: 1 }, { unique: true })
nominationSchema.index({ status: 1, createdAt: -1 })
nominationSchema.index({ submittedBy: 1, createdAt: -1 })
nominationSchema.index({ award: 1, status: 1 })

export type NominationSchemaType = InferSchemaType<typeof nominationSchema>
export type NominationDocument = HydratedDocument<NominationSchemaType>

export const Nomination = mongoose.model<NominationSchemaType>(
  "Nomination",
  nominationSchema
)
