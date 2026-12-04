import { z } from "zod";
import { ALLOWED_PPTX_MIME_TYPE } from "@/lib/submissions/config";
import { PPT_REVIEW_STATUS_OPTIONS } from "@/types/submission";

export const teamOwnershipVerificationSchema = z.object({
  leaderEmail: z
    .string()
    .trim()
    .min(1, "Team Leader Email is required.")
    .email("Enter a valid email address."),
  leaderRegisterNumber: z
    .string()
    .trim()
    .min(1, "Team Leader Register Number is required.")
    .min(4, "Enter a valid Register Number.")
    .max(30, "Register Number is too long."),
});

export function createUploadSessionRequestSchema(maxFileSizeBytes: number) {
  return z.object({
    filename: z
      .string()
      .trim()
      .min(1, "Filename is required.")
      .max(180, "Filename must be under 180 characters.")
      .refine(
        (name) => name.toLowerCase().endsWith(".pptx"),
        "Only .pptx presentation files are allowed."
      ),
    mimeType: z
      .string()
      .trim()
      .refine(
        (mime) => mime === ALLOWED_PPTX_MIME_TYPE,
        "Invalid file MIME type. Only PowerPoint (.pptx) files are accepted."
      ),
    fileSizeBytes: z
      .number()
      .int("File size must be an integer byte count.")
      .positive("File cannot be empty.")
      .max(
        maxFileSizeBytes,
        `File size exceeds the maximum limit of ${Math.round(
          maxFileSizeBytes / (1024 * 1024)
        )} MB.`
      ),
    headerHex: z
      .string()
      .trim()
      .regex(/^[0-9a-fA-F]{8,}$/, "Invalid file header signature."),
  });
}

export const completeSubmissionSchema = z.object({
  storageFileId: z
    .string()
    .trim()
    .min(6, "Invalid storage file reference.")
    .max(200, "Invalid storage file reference.")
    .regex(/^[A-Za-z0-9_-]+$/, "Invalid storage file reference format."),
  originalFilename: z
    .string()
    .trim()
    .min(1, "Original filename is required.")
    .max(180, "Filename must be under 180 characters.")
    .refine(
      (name) => name.toLowerCase().endsWith(".pptx"),
      "Only .pptx presentation files are allowed."
    ),
});

export const adminSubmissionStatusSchema = z.object({
  reviewStatus: z.enum(PPT_REVIEW_STATUS_OPTIONS, {
    errorMap: () => ({
      message:
        "Review status must be Submitted, Under Review, Accepted, or Rejected.",
    }),
  }),
  adminRemarks: z
    .string()
    .trim()
    .max(500, "Remarks must be at most 500 characters.")
    .optional()
    .default(""),
});

export const submissionIdParamSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{4,32}$/, "Invalid Submission ID format.");

export const adminSubmissionDeadlineSchema = z
  .object({
    deadlineLocal: z
      .string()
      .trim()
      .regex(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/,
        "Enter a valid deadline date and time."
      )
      .optional(),
    resetToDefault: z.boolean().optional().default(false),
  })
  .refine((val) => val.resetToDefault || Boolean(val.deadlineLocal), {
    message: "Provide a deadline date and time or reset to the default deadline.",
  });
