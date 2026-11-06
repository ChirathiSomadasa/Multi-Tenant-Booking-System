import { z } from "zod";

/**
 * Zod schema to validate public booking search parameters.
 * Validates requested service ID, optional target date (YYYY-MM-DD), and optional selected slot.
 */
export const bookingSearchParamsSchema = z.object({
  service: z.string().trim().min(1, "Service ID is required"),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format. Expected YYYY-MM-DD")
    .optional(),
  slot: z.string().trim().optional(),
});

export type BookingSearchParams = z.infer<typeof bookingSearchParamsSchema>;
