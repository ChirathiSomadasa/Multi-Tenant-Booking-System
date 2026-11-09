"use server";

import {
  createBooking,
  type CreateBookingResult,
} from "@/lib/booking";
import {
  createBookingSchema,
  type CreateBookingInput,
} from "@/lib/validators/booking";

export interface BookingActionResult {
  success: boolean;
  cancelToken?: string;
  redirectUrl?: string;
  reason?: string;
  message?: string;
  errors?: {
    tenantSlug?: string[];
    serviceId?: string[];
    startsAtISO?: string[];
    name?: string[];
    email?: string[];
    phone?: string[];
    general?: string[];
  };
}

/**
 * Server Action for customers booking an appointment online.
 * Re-validates input, prevents double-booking, and handles race conditions safely.
 */
export async function createBookingAction(
  input: CreateBookingInput
): Promise<BookingActionResult> {
  // 1. Validate payload with Zod schema
  const validation = createBookingSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      errors: validation.error.flatten().fieldErrors,
      message: "Please check the form for errors.",
    };
  }

  // 2. Execute safe atomic booking creation
  try {
    const result: CreateBookingResult = await createBooking(validation.data);

    if (!result.ok) {
      if (result.reason === "SLOT_TAKEN") {
        return {
          success: false,
          reason: "SLOT_TAKEN",
          message: "That time was just booked. Please pick another available time.",
        };
      }

      return {
        success: false,
        reason: result.reason,
        message: result.message || "Failed to create appointment.",
      };
    }

    return {
      success: true,
      cancelToken: result.booking.cancelToken,
      redirectUrl: `/b/${validation.data.tenantSlug}/confirmed/${result.booking.cancelToken}`,
    };
  } catch (err: unknown) {
    console.error("Booking action failed:", err);
    return {
      success: false,
      message: "An unexpected error occurred while confirming your booking. Please try again.",
    };
  }
}
