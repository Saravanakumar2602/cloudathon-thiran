import { z } from "zod";
import { REGISTRATION_STATUS_OPTIONS } from "@/types/admin";

export const updateRegistrationStatusSchema = z.object({
  status: z.enum(REGISTRATION_STATUS_OPTIONS, {
    errorMap: () => ({
      message:
        "Status must be one of: Registered, Pending Review, Shortlisted, or Rejected.",
    }),
  }),
});

export const registrationIdParamSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{4,32}$/, "Invalid Registration ID format.");
