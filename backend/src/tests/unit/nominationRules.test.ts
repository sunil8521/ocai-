import { describe, expect, it } from "vitest"
import { createNominationSchema } from "../../modules/nominations/nominations.validation.js"
import { updateNominationStatusSchema } from "../../modules/admin/admin.validation.js"
import { formatNominationId } from "../../utils/nominationId.js"
import {
  buildPaginationMeta,
  parsePaginationParams,
} from "../../utils/pagination.js"

const VALID_AWARD_ID = "65f1a2b3c4d5e6f7a8b9c0d1"

const basePayload = {
  awardId: VALID_AWARD_ID,
  nominationType: "someone_else" as const,
  nomineeName: "Diya Nair",
  ageGroup: "18-25" as const,
  nomineeMobile: "+919000000101",
  nomineeEmail: "diya@ocaiawards.example",
  socialProfileUrl: "https://example.org/profiles/diya",
  biography:
    "Designed a multilingual civic literacy initiative serving community libraries across three districts.",
}

describe("Nomination & Domain Validation Unit Tests", () => {
  it("formats sequential tracking IDs as OCAI-2026-XXXX", () => {
    expect(formatNominationId(1)).toBe("OCAI-2026-0001")
    expect(formatNominationId(42)).toBe("OCAI-2026-0042")
    expect(formatNominationId(1234)).toBe("OCAI-2026-1234")
  })

  it("parses and bounds pagination parameters safely", () => {
    expect(parsePaginationParams("2", "15", 10, 100)).toEqual({
      page: 2,
      limit: 15,
      skip: 15,
    })
    expect(parsePaginationParams("0", "500", 10, 50)).toEqual({
      page: 1,
      limit: 50,
      skip: 0,
    })
    expect(parsePaginationParams(undefined, undefined, 9, 100)).toEqual({
      page: 1,
      limit: 9,
      skip: 0,
    })

    expect(buildPaginationMeta(2, 10, 25)).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
    })
    expect(buildPaginationMeta(1, 10, 0)).toEqual({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 1,
    })
  })

  it("requires guardianInfo when ageGroup is 8-17", () => {
    const result = createNominationSchema.safeParse({
      ...basePayload,
      ageGroup: "8-17",
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path.join("."))
      expect(fields).toContain("guardianInfo.fullName")
      expect(fields).toContain("guardianInfo.mobileNumber")
      expect(fields).toContain("guardianInfo.email")
    }
  })

  it("accepts 8-17 nomination when complete guardianInfo is provided", () => {
    const result = createNominationSchema.safeParse({
      ...basePayload,
      ageGroup: "8-17",
      guardianInfo: {
        fullName: "Priya Nair",
        relationship: "Parent",
        mobileNumber: "+919000000199",
        email: "priya.guardian@ocaiawards.example",
      },
    })

    expect(result.success).toBe(true)
  })

  it("rejects non-http socialProfileUrl protocols", () => {
    const result = createNominationSchema.safeParse({
      ...basePayload,
      socialProfileUrl: "ftp://example.org/profile",
    })

    expect(result.success).toBe(false)
  })

  it("requires adminRemarks (min 5 chars) when rejecting a nomination", () => {
    const missingRemarks = updateNominationStatusSchema.safeParse({
      status: "Rejected",
      adminRemarks: "no",
    })
    expect(missingRemarks.success).toBe(false)

    const acceptedWithoutRemarks = updateNominationStatusSchema.safeParse({
      status: "Accepted",
    })
    expect(acceptedWithoutRemarks.success).toBe(true)

    const validReject = updateNominationStatusSchema.safeParse({
      status: "Rejected",
      adminRemarks: "Profile link cannot be verified publicly.",
    })
    expect(validReject.success).toBe(true)
  })
})
