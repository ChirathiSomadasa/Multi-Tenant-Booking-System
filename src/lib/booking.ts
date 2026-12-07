import { db } from "@/lib/db";
import { BookingStatus, Role, type Booking } from "../../prisma/generated/client";
import { getSlotsForDay } from "@/lib/slots";
import { getTenantTodayString } from "@/lib/booking-dates";
import { canCancel } from "@/lib/cancel";

export interface CreateBookingOptions {
  tenantSlug: string;
  serviceId: string;
  startsAtISO: string;
  name: string;
  email: string;
  phone?: string | null;
  now?: Date;
}

export type CreateBookingSuccess = {
  ok: true;
  booking: Booking & {
    service?: {
      name: string;
      durationMin: number;
      priceCents: number;
    };
    customer?: {
      name: string;
      email: string;
      phone: string | null;
    };
    tenant?: {
      name: string;
      slug: string;
      timezone: string;
    };
  };
};

export type CreateBookingFailure = {
  ok: false;
  reason:
    | "SLOT_TAKEN"
    | "TENANT_NOT_FOUND"
    | "SERVICE_NOT_FOUND"
    | "OWNER_NOT_FOUND"
    | "INVALID_INPUT";
  message: string;
};

export type CreateBookingResult = CreateBookingSuccess | CreateBookingFailure;

/**
 * Checks whether an error thrown by the database indicates a Postgres
 * exclusion constraint violation (code 23P01 / no_overlapping_bookings).
 */
export function isExclusionViolation(error: unknown): boolean {
  if (!error) return false;

  const str = typeof error === "object" ? JSON.stringify(error) : String(error);
  if (
    str.includes("23P01") ||
    str.includes("no_overlapping_bookings") ||
    str.includes("exclusion constraint") ||
    str.includes("conflicting key value violates exclusion constraint")
  ) {
    return true;
  }

  if (typeof error === "object" && error !== null) {
    const err = error as Record<string, unknown>;
    if (err.code === "23P01") {
      return true;
    }
    const meta = err.meta as Record<string, unknown> | undefined;
    const driverAdapterError = meta?.driverAdapterError as Record<string, unknown> | undefined;
    const cause = driverAdapterError?.cause as Record<string, unknown> | undefined;
    if (cause?.code === "23P01") {
      return true;
    }
    if (
      typeof err.message === "string" &&
      (err.message.includes("23P01") ||
        err.message.includes("no_overlapping_bookings") ||
        err.message.includes("exclusion"))
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Atomically creates a customer appointment in a single database transaction.
 *
 * 1. Validates input and parses requested start time.
 * 2. Re-validates slot availability against getSlotsForDay (never trusts client).
 * 3. Upserts customer by (tenantId, email) and creates booking inside transaction.
 * 4. Catches database exclusion constraint violation (code 23P01) and returns { ok: false, reason: 'SLOT_TAKEN' }.
 */
export async function createBooking(
  input: CreateBookingOptions
): Promise<CreateBookingResult> {
  const startsAt = new Date(input.startsAtISO);
  if (isNaN(startsAt.getTime())) {
    return {
      ok: false,
      reason: "INVALID_INPUT",
      message: "Invalid appointment slot time format",
    };
  }

  // 1. Look up tenant by slug
  const tenant = await db.tenant.findUnique({
    where: { slug: input.tenantSlug },
    select: {
      id: true,
      name: true,
      slug: true,
      timezone: true,
    },
  });

  if (!tenant) {
    return {
      ok: false,
      reason: "TENANT_NOT_FOUND",
      message: "The requested business was not found",
    };
  }

  // 2. Look up active service ensuring strict tenant scoping
  const service = await db.service.findFirst({
    where: {
      id: input.serviceId,
      tenantId: tenant.id,
      active: true,
    },
    select: {
      id: true,
      name: true,
      durationMin: true,
      bufferMin: true,
      priceCents: true,
    },
  });

  if (!service) {
    return {
      ok: false,
      reason: "SERVICE_NOT_FOUND",
      message: "The selected service is not available for this business",
    };
  }

  // 3. Find owner membership
  const ownerMembership = await db.membership.findFirst({
    where: {
      tenantId: tenant.id,
      role: Role.OWNER,
    },
    select: {
      id: true,
    },
    orderBy: {
      id: "asc",
    },
  });

  if (!ownerMembership) {
    return {
      ok: false,
      reason: "OWNER_NOT_FOUND",
      message: "Business schedule is not configured",
    };
  }

  // 4. Determine tenant-local date string for the requested slot
  const dateStr = getTenantTodayString(tenant.timezone, startsAt);

  // 5. Re-validate slot against getSlotsForDay (never trust client)
  const availableSlots = await getSlotsForDay(tenant.id, service.id, dateStr, {
    now: input.now ?? new Date(),
  });

  const slotMatched = availableSlots.some(
    (slot) => slot.getTime() === startsAt.getTime()
  );

  if (!slotMatched) {
    return {
      ok: false,
      reason: "SLOT_TAKEN",
      message: "That time was just booked. Please pick another available time.",
    };
  }

  // 6. Calculate end time based on service duration
  const endsAt = new Date(startsAt.getTime() + service.durationMin * 60 * 1000);

  try {
    return await db.$transaction(
      async (tx) => {
        // 7. Upsert customer by (tenantId, email)
        const customer = await tx.customer.upsert({
          where: {
            tenantId_email: {
              tenantId: tenant.id,
              email: input.email.toLowerCase().trim(),
            },
          },
          update: {
            name: input.name.trim(),
            phone: input.phone?.trim() || null,
          },
          create: {
            tenantId: tenant.id,
            name: input.name.trim(),
            email: input.email.toLowerCase().trim(),
            phone: input.phone?.trim() || null,
          },
        });

        // 8. Insert booking for owner membership
        const booking = await tx.booking.create({
          data: {
            tenantId: tenant.id,
            serviceId: service.id,
            membershipId: ownerMembership.id,
            customerId: customer.id,
            startsAt,
            endsAt,
            status: BookingStatus.CONFIRMED,
          },
          include: {
            service: {
              select: {
                name: true,
                durationMin: true,
                priceCents: true,
              },
            },
            customer: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
            tenant: {
              select: {
                name: true,
                slug: true,
                timezone: true,
              },
            },
          },
        });

        return {
          ok: true as const,
          booking,
        };
      },
      { maxWait: 15000, timeout: 30000 }
    );
  } catch (err: unknown) {
    if (isExclusionViolation(err)) {
      return {
        ok: false,
        reason: "SLOT_TAKEN",
        message: "That time was just booked. Please pick another available time.",
      };
    }

    console.error("Unexpected error in createBooking:", err);
    throw err;
  }
}

/**
 * Queries a booking by its unique cancelToken and validates tenant slug.
 */
export async function getBookingByCancelToken(
  cancelToken: string,
  tenantSlug: string
) {
  return await db.booking.findFirst({
    where: {
      cancelToken,
      tenant: {
        slug: tenantSlug,
      },
    },
    include: {
      tenant: {
        select: {
          id: true,
          name: true,
          slug: true,
          timezone: true,
        },
      },
      service: {
        select: {
          id: true,
          name: true,
          durationMin: true,
          priceCents: true,
        },
      },
      customer: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  });
}

export type CancelBookingResult =
  | { ok: true; booking: Booking }
  | {
      ok: false;
      reason: "NOT_FOUND" | "ALREADY_CANCELLED" | "TOO_LATE" | "INVALID_STATUS";
      message: string;
    };

/**
 * Cancels a booking via its unique cancelToken scoped to a tenant slug.
 * Enforces the business rule that cancellation is only permitted up to 2 hours
 * before the scheduled appointment start time.
 */
export async function cancelBookingByToken(
  cancelToken: string,
  tenantSlug: string,
  now: Date = new Date()
): Promise<CancelBookingResult> {
  const booking = await db.booking.findFirst({
    where: {
      cancelToken,
      tenant: { slug: tenantSlug },
    },
  });

  if (!booking) {
    return {
      ok: false,
      reason: "NOT_FOUND",
      message: "The requested appointment was not found.",
    };
  }

  if (booking.status === BookingStatus.CANCELLED) {
    return {
      ok: false,
      reason: "ALREADY_CANCELLED",
      message: "This appointment has already been cancelled.",
    };
  }

  if (booking.status !== BookingStatus.CONFIRMED) {
    return {
      ok: false,
      reason: "INVALID_STATUS",
      message: `Cannot cancel an appointment that is marked as ${booking.status.toLowerCase()}.`,
    };
  }

  if (!canCancel(now, booking.startsAt)) {
    return {
      ok: false,
      reason: "TOO_LATE",
      message: "Appointments can only be cancelled up to 2 hours before the scheduled time.",
    };
  }

  const updated = await db.booking.update({
    where: { id: booking.id, tenantId: booking.tenantId },
    data: { status: BookingStatus.CANCELLED },
  });

  return {
    ok: true,
    booking: updated,
  };
}
