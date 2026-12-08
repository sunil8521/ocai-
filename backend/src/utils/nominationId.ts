import { Counter } from "../models/counter.model.js"

const NOMINATION_COUNTER_ID = "nomination_2026"

export function formatNominationId(seq: number): string {
  return `OCAI-2026-${String(seq).padStart(4, "0")}`
}

export async function generateNextNominationId(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { _id: NOMINATION_COUNTER_ID },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  )

  return formatNominationId(counter.seq)
}
