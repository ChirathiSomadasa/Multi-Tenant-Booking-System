"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  createBooking,
  cancelBookingByToken,
  type CreateBookingResult,
} from "@/lib/booking";
import {
  createBookingSchema,
  cancelBookingSchema,
  type CreateBookingInput,
} from "@/lib/validators/booking";
import { sendBookingConfirmation } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";

const PUBLIC_BOOKING_LIMIT = 10;
const PUBLIC_CANCEL_LIMIT = 10;
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute

async function getClientIp(): Promise<string> {
  try {
    const hdrs = await headers();
    const forwardedFor = hdrs.get("x-forwarded-for");
    if (forwardedFor) {
      return forwardedFor.split(",")[0]?.trim() || "unknown";
    }
    return hdrs.get("x-real-ip")?.trim() || "unknown";
  } catch {
    return "unknown";
  }
}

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
 * Re-validates input with Zod, enforces per-IP rate limiting, prevents double-booking,
 * and sends email confirmation safely.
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

  // 2. Enforce simple rate limiting on public booking endpoint
  const clientIp = await getClientIp();
  const rateLimit = checkRateLimit(
    `create-booking:${clientIp}:${validation.data.tenantSlug}`,
    {
      limit: PUBLIC_BOOKING_LIMIT,
      windowMs: RATE_LIMIT_WINDOW_MS,
    }
  );
  if (!rateLimit.allowed) {
    return {
      success: false,
      reason: "RATE_LIMITED",
      message: "Too many booking attempts. Please wait a minute and try again.",
    };
  }

  // 3. Execute safe atomic booking creation
  try {
    const result: CreateBookingResult = await createBooking(validation.data);

    if (!result.ok) {
      if (result.reason === "SLOT_TAKEN") {
        return {
          success: false,
          reason: "SLOT_TAKEN",
          message:
            "That time was just booked. Please pick another available time.",
        };
      }

      return {
        success: false,
        reason: result.reason,
        message: result.message || "Failed to create appointment.",
      };
    }

    // 4. Send confirmation email inside try/catch so an email failure never fails the booking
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
      message:
        "An unexpected error occurred while confirming your booking. Please try again.",
    };
  }
}

/**
 * Server Action for customers cancelling an appointment online.
 * Validates input with Zod, enforces per-IP rate limiting, tenant scoping,
 * and the 2-hour cancellation cutoff rule.
 */
export async function cancelBookingAction(
  tenantSlug: string,
  cancelToken: string
): Promise<CancelActionResult> {
  const validation = cancelBookingSchema.safeParse({
    tenantSlug,
    cancelToken,
  });

  if (!validation.success) {
    return {
      success: false,
      message: "Invalid cancellation request.",
    };
  }

  const clientIp = await getClientIp();
  const rateLimit = checkRateLimit(
    `cancel-booking:${clientIp}:${validation.data.tenantSlug}`,
    {
      limit: PUBLIC_CANCEL_LIMIT,
      windowMs: RATE_LIMIT_WINDOW_MS,
    }
  );
  if (!rateLimit.allowed) {
    return {
      success: false,
      reason: "RATE_LIMITED",
      message:
        "Too many cancellation attempts. Please wait a minute and try again.",
    };
  }

  try {
    const result = await cancelBookingByToken(
      validation.data.cancelToken,
      validation.data.tenantSlug
    );

    if (!result.ok) {
      return {
        success: false,
        reason: result.reason,
        message: result.message,
      };
    }

    revalidatePath(
      `/b/${validation.data.tenantSlug}/cancel/${validation.data.cancelToken}`
    );
    revalidatePath(
      `/b/${validation.data.tenantSlug}/confirmed/${validation.data.cancelToken}`
    );

    return {
      success: true,
      message: "Your appointment has been cancelled successfully.",
    };
  } catch (err: unknown) {
    console.error("Cancel action failed:", err);
    return {
      success: false,
      message:
        "An unexpected error occurred while cancelling your appointment. Please try again.",
    };
  }
}
