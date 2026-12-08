import mongoose, { Schema, type InferSchemaType } from "mongoose"

const counterSchema = new Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    seq: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { versionKey: false }
)

export type CounterSchemaType = InferSchemaType<typeof counterSchema>

export const Counter = mongoose.model<CounterSchemaType>(
  "Counter",
  counterSchema
)
