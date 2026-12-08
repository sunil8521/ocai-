import { z } from "zod"

export const reviewNominationSchema = z
  .object({
    status: z.enum(["Accepted", "Rejected"], {
      message: "Select Accepted or Rejected",
    }),
    adminRemarks: z
      .string()
      .trim()
      .max(1000, "Admin remarks cannot exceed 1000 characters"),
  })
  .superRefine((data, ctx) => {
    if (data.status === "Rejected" && data.adminRemarks.trim().length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["adminRemarks"],
        message: "Please provide a clear reason/remark (min 5 chars) when rejecting",
      })
    }
  })

export type ReviewNominationFormValues = z.infer<typeof reviewNominationSchema>
