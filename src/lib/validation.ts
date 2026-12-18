import { z } from "zod";

export const createRequestSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters.")
      .max(120, "Title must be 120 characters or fewer."),
    description: z
      .string()
      .trim()
      .min(3, "Description must be at least 3 characters.")
      .max(2000, "Description must be 2,000 characters or fewer."),
  })
  .strict();

export const updateRequestStatusSchema = z
  .object({
    status: z.enum(["Draft", "Submitted", "Approved", "Rejected", "Cancelled"]),
  })
  .strict();
