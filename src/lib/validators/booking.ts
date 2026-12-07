import { z } from "zod";

/**
 * Zod schema to validate public customer booking creation.
 */
export const createBookingSchema = z.object({
  tenantSlug: z
    .string()
    .trim()
    .min(1, "Tenant slug is required")
    .max(100, "Tenant slug is too long"),
  serviceId: z
    .string()
    .trim()
    .min(1, "Service ID is required"),
  startsAtISO: z
    .string()
    .trim()
    .min(1, "Appointment slot time is required")
    .refine((val) => !isNaN(new Date(val).getTime()), {
      message: "Invalid appointment slot time format",
    }),
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .max(255, "Email address is too long"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional()
    .or(z.literal("")),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

/**
 * Zod schema to validate public customer booking cancellation.
 */
export const cancelBookingSchema = z.object({
  tenantSlug: z
    .string()
    .trim()
    .min(1, "Tenant slug is required")
    .max(100, "Tenant slug is too long"),
  cancelToken: z
    .string()
    .trim()
    .min(1, "Cancellation token is required")
    .max(128, "Cancellation token is invalid"),
});

export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
