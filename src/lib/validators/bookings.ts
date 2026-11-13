import { z } from "zod";

export const bookingStatusEnum = z.enum([
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "NO_SHOW",
]);

export type BookingStatusType = z.infer<typeof bookingStatusEnum>;

/**
 * Validator for updating a booking's status from the dashboard.
 */
export const updateBookingStatusSchema = z.object({
  bookingId: z.string().trim().min(1, "Booking ID is required"),
  status: bookingStatusEnum,
});

export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

/**
 * Validator for querying and filtering bookings in the dashboard.
 */
export const listBookingsQuerySchema = z.object({
  status: z
    .enum(["ALL", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"])
    .optional()
    .default("ALL"),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type ListBookingsQueryInput = z.infer<typeof listBookingsQuerySchema>;
