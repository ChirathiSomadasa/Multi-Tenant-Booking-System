export interface TimeWindow {
  startMinute: number;
  endMinute: number;
}

export interface BusyInterval {
  startsAt: Date;
  endsAt: Date;
}

export interface GetAvailableSlotsInput {
  date: string; // 'YYYY-MM-DD' (tenant-local)
  timeZone: string; // IANA
  windows: TimeWindow[];
  busy: BusyInterval[];
  serviceDurationMin: number;
  bufferMin: number;
  stepMin?: number; // default = 15
  now: Date;
  minNoticeMin?: number; // default = 60
}

/**
 * Converts a tenant-local date and minute from local midnight (0..1440)
 * into a UTC Date object in a DST-safe manner using Intl.DateTimeFormat.
 */
export function localMinuteToUtcDate(
  dateStr: string,
  minute: number,
  timeZone: string
): Date {
  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  const hour = Math.floor(minute / 60);
  const min = minute % 60;

  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  function getOffset(utcMillis: number): number {
    const parts = dtf.formatToParts(new Date(utcMillis));
    const map: Record<string, string> = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    const y = parseInt(map.year, 10);
    const m = parseInt(map.month, 10);
    const d = parseInt(map.day, 10);
    let h = parseInt(map.hour, 10);
    if (h === 24) h = 0; // Some ICU engines return 24 for midnight
    const mi = parseInt(map.minute, 10);
    const s = parseInt(map.second, 10);

    const asLocal = Date.UTC(y, m - 1, d, h, mi, s);
    return asLocal - utcMillis;
  }

  // Initial estimate treating local year/month/day/hour/min as UTC
  const guess = Date.UTC(year, month - 1, day, hour, min, 0);
  const offset1 = getOffset(guess);
  let res = guess - offset1;
  const offset2 = getOffset(res);
  if (offset1 !== offset2) {
    res = guess - offset2;
  }
  return new Date(res);
}

/**
 * PURE function to compute available booking slots.
 * No database access inside it.
 *
 * Rules:
 * 1. Convert local windows to UTC for the date using the timezone (DST-safe).
 * 2. A slot [start, start + duration + buffer) must fit inside a window and not
 *    overlap any busy interval (touching edges are allowed).
 * 3. Drop slots before now + minNoticeMin.
 * 4. Output sorted by start time ascending.
 */
export function getAvailableSlots(input: GetAvailableSlotsInput): Date[] {
  const {
    date,
    timeZone,
    windows,
    busy,
    serviceDurationMin,
    bufferMin,
    stepMin = 15,
    now,
    minNoticeMin = 60,
  } = input;

  if (!windows || windows.length === 0 || serviceDurationMin <= 0) {
    return [];
  }

  const minNoticeMs = minNoticeMin * 60 * 1000;
  const minAllowedTime = now.getTime() + minNoticeMs;
  const totalSlotDurationMs = (serviceDurationMin + bufferMin) * 60 * 1000;

  const validSlots: Date[] = [];
  const seenTimestamps = new Set<number>();

  for (const window of windows) {
    const { startMinute, endMinute } = window;
    if (endMinute <= startMinute) continue;

    const windowStartUtc = localMinuteToUtcDate(date, startMinute, timeZone);
    const windowEndUtc = localMinuteToUtcDate(date, endMinute, timeZone);

    for (
      let minute = startMinute;
      minute + serviceDurationMin + bufferMin <= endMinute;
      minute += stepMin
    ) {
      const slotStart = localMinuteToUtcDate(date, minute, timeZone);
      const slotStartTime = slotStart.getTime();
      const slotEndTime = slotStartTime + totalSlotDurationMs;

      // Rule: Slot + buffer must fit completely inside the window
      if (
        slotStartTime < windowStartUtc.getTime() ||
        slotEndTime > windowEndUtc.getTime()
      ) {
        continue;
      }

      // Rule: Drop slots before now + minNoticeMin
      if (slotStartTime < minAllowedTime) {
        continue;
      }

      // Rule: Must not overlap any busy interval (touching edges allowed)
      let overlapsBusy = false;
      for (const b of busy) {
        const busyStart = b.startsAt.getTime();
        const busyEnd = b.endsAt.getTime();

        // Overlap exists if max(startA, startB) < min(endA, endB)
        if (
          Math.max(slotStartTime, busyStart) < Math.min(slotEndTime, busyEnd)
        ) {
          overlapsBusy = true;
          break;
        }
      }

      if (overlapsBusy) {
        continue;
      }

      // Record valid slot
      if (!seenTimestamps.has(slotStartTime)) {
        seenTimestamps.add(slotStartTime);
        validSlots.push(slotStart);
      }
    }
  }

  // Rule: Output sorted by start time ascending
  validSlots.sort((a, b) => a.getTime() - b.getTime());

  return validSlots;
}
