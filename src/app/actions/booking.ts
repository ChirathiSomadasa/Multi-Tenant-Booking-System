"use server";

import { revalidatePath } from "next/cache";
import {
  createBooking,
  cancelBookingByToken,
  type CreateBookingResult,
} from "@/lib/booking";
import {
  createBookingSchema,
  type CreateBookingInput,
} from "@/lib/validators/booking";
import { sendBookingConfirmation } from "@/lib/email";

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

export interface CancelActionResult {
  success: boolean;
  message?: string;
  reason?: string;
}

/**
 * Server Action for customers booking an appointment online.
 * Re-validates input, prevents double-booking, sends email confirmation, and handles race conditions safely.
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

    // 3. Send confirmation email inside try/catch so an email failure never fails the booking
    try {
      await sendBookingConfirmation({
        to: validation.data.email,
        customerName: validation.data.name,
        businessName: result.booking.tenant?.name || validation.data.tenantSlug,
        serviceName: result.booking.service?.name || "Appointment",
        startsAt: result.booking.startsAt,
        timeZone: result.booking.tenant?.timezone || "UTC",
        tenantSlug: validation.data.tenantSlug,
        cancelToken: result.booking.cancelToken,
      });
    } catch (emailErr) {
      console.error("[booking] Failed to send confirmation email:", emailErr);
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

/**
 * Server Action for customers cancelling an appointment online.
 * Enforces tenant scoping and the 2-hour cancellation cutoff rule.
 */
export async function cancelBookingAction(
  tenantSlug: string,
  cancelToken: string
): Promise<CancelActionResult> {
  if (!tenantSlug || !cancelToken) {
    return {
      success: false,
      message: "Invalid cancellation request.",
    };
  }

  try {
    const result = await cancelBookingByToken(cancelToken, tenantSlug);

    if (!result.ok) {
      return {
        success: false,
        reason: result.reason,
        message: result.message,
      };
    }

    revalidatePath(`/b/${tenantSlug}/cancel/${cancelToken}`);
    revalidatePath(`/b/${tenantSlug}/confirmed/${cancelToken}`);

    return {
      success: true,
      message: "Your appointment has been cancelled successfully.",
    };
  } catch (err: unknown) {
    console.error("Cancel action failed:", err);
    return {
      success: false,
      message: "An unexpected error occurred while cancelling your appointment. Please try again.",
    };
  }
}
