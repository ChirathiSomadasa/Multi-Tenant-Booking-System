import { db } from "@/lib/db";
import { BookingStatus, Role, Prisma } from "../../prisma/generated/client";
import { getAvailableSlots, localMinuteToUtcDate } from "@/lib/availability";

export interface GetSlotsForDayOptions {
  now?: Date;
  stepMin?: number;
  minNoticeMin?: number;
  tx?: Prisma.TransactionClient;
}

/**
 * Loads workspace data and existing calendar commitments for a specific day,
 * then computes available UTC booking slots.
 *
 * @param tenantId - The tenant's unique identifier.
 * @param serviceId - The requested service ID (must belong to this tenant).
 * @param dateStr - Target date formatted as 'YYYY-MM-DD' (tenant-local).
 * @param options - Optional overrides for current time, step size, minimum notice, and transaction client.
 * @returns Array of available slot start times as UTC Dates.
 */
export async function getSlotsForDay(
  tenantId: string,
  serviceId: string,
  dateStr: string,
  options?: GetSlotsForDayOptions
): Promise<Date[]> {
  const client = options?.tx ?? db;

  // 1. Validate date format (YYYY-MM-DD)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return [];
  }

  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    return [];
  }

  // 2. Load tenant to retrieve local IANA timezone
  const tenant = await client.tenant.findUnique({
    where: { id: tenantId },
    select: { id: true, timezone: true },
  });

  if (!tenant) {
    return [];
  }

  // 3. Load active service ensuring strict tenant scoping
  const service = await client.service.findFirst({
    where: {
      id: serviceId,
      tenantId,
      active: true,
    },
    select: {
      id: true,
      durationMin: true,
      bufferMin: true,
    },
  });

  if (!service) {
    return [];
  }

  // 4. Find the owner membership for this tenant
  const ownerMembership = await client.membership.findFirst({
    where: {
      tenantId,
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
    return [];
  }

  // 5. Determine calendar dayOfWeek (0 = Sunday, 1 = Monday, ... 6 = Saturday)
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();

  // 6. Query owner's weekly availability windows for this weekday
  const windows = await client.availability.findMany({
    where: {
      membershipId: ownerMembership.id,
      dayOfWeek,
    },
    select: {
      startMinute: true,
      endMinute: true,
    },
    orderBy: {
      startMinute: "asc",
    },
  });

  if (windows.length === 0) {
    return [];
  }

  // 7. Calculate the full UTC range covering this local day
  const dayStartUtc = localMinuteToUtcDate(dateStr, 0, tenant.timezone);
  const dayEndUtc = localMinuteToUtcDate(dateStr, 1440, tenant.timezone);

  // 8. Query non-cancelled bookings overlapping this day
  const bookings = await client.booking.findMany({
    where: {
      tenantId,
      membershipId: ownerMembership.id,
      status: { not: BookingStatus.CANCELLED },
      startsAt: { lt: dayEndUtc },
      endsAt: { gt: dayStartUtc },
    },
    select: {
      startsAt: true,
      endsAt: true,
    },
  });

  // 9. Query TimeOff rows overlapping this day
  const timeOffs = await client.timeOff.findMany({
    where: {
      membershipId: ownerMembership.id,
      startsAt: { lt: dayEndUtc },
      endsAt: { gt: dayStartUtc },
    },
    select: {
      startsAt: true,
      endsAt: true,
    },
  });

  // 10. Combine into busy intervals
  const busy = [
    ...bookings.map((b) => ({ startsAt: b.startsAt, endsAt: b.endsAt })),
    ...timeOffs.map((t) => ({ startsAt: t.startsAt, endsAt: t.endsAt })),
  ];

  // 11. Call pure getAvailableSlots function
  return getAvailableSlots({
    date: dateStr,
    timeZone: tenant.timezone,
    windows,
    busy,
    serviceDurationMin: service.durationMin,
    bufferMin: service.bufferMin,
    stepMin: options?.stepMin ?? 15,
    now: options?.now ?? new Date(),
    minNoticeMin: options?.minNoticeMin ?? 60,
  });
}
