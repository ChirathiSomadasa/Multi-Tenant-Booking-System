/**
 * Utilities for customer-facing public booking date calculations,
 * day window generations, and slot time formatting.
 */

/**
 * Returns today's date formatted as YYYY-MM-DD relative to a specific IANA timezone.
 */
export function getTenantTodayString(timeZone: string, now: Date = new Date()): string {
  try {
    const dtf = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return dtf.format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export interface DayOption {
  dateStr: string; // YYYY-MM-DD
  dayName: string; // e.g. "Mon"
  dayNumber: number; // e.g. 15
  monthName: string; // e.g. "Jun"
  isToday: boolean;
}

/**
 * Generates an array of the next 30 calendar days starting from today in the given timezone.
 */
export function getNext30Days(timeZone: string, now: Date = new Date()): DayOption[] {
  const todayStr = getTenantTodayString(timeZone, now);
  const [y, m, d] = todayStr.split("-").map(Number);
  const baseUtc = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));

  const dayFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  });
  const monthFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
  });

  const days: DayOption[] = [];

  for (let i = 0; i < 30; i++) {
    const dayDate = new Date(baseUtc.getTime() + i * 24 * 60 * 60 * 1000);
    const dateStr = dayDate.toISOString().slice(0, 10);
    const dayNumber = dayDate.getUTCDate();
    const dayName = dayFormatter.format(dayDate);
    const monthName = monthFormatter.format(dayDate);

    days.push({
      dateStr,
      dayName,
      dayNumber,
      monthName,
      isToday: i === 0,
    });
  }

  return days;
}

/**
 * Formats a slot UTC Date into local time string for the tenant's timezone (e.g. "9:30 AM").
 */
export function formatSlotDisplay(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch {
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }
}

/**
 * Formats price in cents into currency format (e.g. 3500 -> "Rs. 35.00").
 */
export function formatPrice(priceCents: number): string {
  const amount = (priceCents / 100).toFixed(2);
  return `Rs. ${amount}`;
}

/**
 * Formats a duration in minutes into a concise human-readable string:
 * - < 60 min -> "30 min"
 * - exact hours -> "1 h", "2 h"
 * - hours + minutes -> "1 h 30 min"
 */
export function formatDuration(durationMin: number): string {
  if (durationMin < 60) {
    return `${durationMin} min`;
  }
  const hours = Math.floor(durationMin / 60);
  const mins = durationMin % 60;
  return mins === 0 ? `${hours} h` : `${hours} h ${mins} min`;
}

/**
 * Formats appointment start and end times in the tenant's timezone.
 */
export function formatBookingDateTime(
  startsAt: Date,
  endsAt: Date,
  timezone: string
): {
  dateStr: string;
  timeStr: string;
} {
  try {
    const dateFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const timeFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    return {
      dateStr: dateFormatter.format(startsAt),
      timeStr: `${timeFormatter.format(startsAt)} – ${timeFormatter.format(endsAt)}`,
    };
  } catch {
    return {
      dateStr: startsAt.toISOString().slice(0, 10),
      timeStr: `${startsAt.toISOString().slice(11, 16)} – ${endsAt.toISOString().slice(11, 16)} UTC`,
    };
  }
}
