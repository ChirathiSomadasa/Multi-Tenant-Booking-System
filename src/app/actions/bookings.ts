"use server";

import { revalidatePath } from "next/cache";
import { requireTenantMember } from "@/lib/tenant";
import { updateBookingStatus } from "@/lib/bookings";
import {
  updateBookingStatusSchema,
  type UpdateBookingStatusInput,
} from "@/lib/validators/bookings";

export interface UpdateBookingStatusResult {
  success: boolean;
  error?: string;
}

/**
 * Server Action for an owner or staff member to update a booking's status
 * (e.g. COMPLETED, NO_SHOW, CANCELLED).
 *
 * Authorization: Enforces authenticated tenant membership (Owner or Staff).
 * Tenant scoping: tenantId is derived securely from the authenticated database
 * membership, never from user input.
 */
export async function updateBookingStatusAction(
  input: UpdateBookingStatusInput
): Promise<UpdateBookingStatusResult> {
  let tenantId: string;

  try {
    const ctx = await requireTenantMember();
    tenantId = ctx.tenantId;
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Unauthorized: Active workspace membership required.",
    };
  }

  const validation = updateBookingStatusSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message ?? "Invalid input parameters.",
    };
  }

  const { bookingId, status } = validation.data;

  try {
    const updated = await updateBookingStatus(tenantId, bookingId, status);

    if (!updated) {
      return {
        success: false,
        error: "Booking not found or not authorized for this workspace.",
      };
    }

    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to update booking status. Please try again.",
    };
  }
}
