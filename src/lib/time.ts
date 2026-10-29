/**
 * Time utility functions for converting between HH:MM (local business time)
 * and minutes from local midnight (0 to 1440).
 */

const HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$|^24:00$/;

/**
 * Converts a 24-hour time string in "HH:MM" format to minutes from local midnight.
 * Supports values from "00:00" (0) up to "24:00" (1440).
 *
 * @param timeStr - The time string in "HH:MM" format.
 * @returns Minutes from midnight (0 - 1440).
 * @throws Error if the string is not valid HH:MM or out of bounds.
 */
export function hhmmToMinutes(timeStr: string): number {
  if (typeof timeStr !== "string" || !HHMM_REGEX.test(timeStr.trim())) {
    throw new Error(
      `Invalid time format: "${timeStr}". Expected HH:MM between 00:00 and 24:00.`
    );
  }

  const trimmed = timeStr.trim();
  if (trimmed === "24:00") {
    return 1440;
  }

  const [hoursStr, minutesStr] = trimmed.split(":");
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);

  return hours * 60 + minutes;
}

/**
 * Converts minutes from local midnight (0 - 1440) to a 24-hour "HH:MM" string.
 *
 * @param minutes - Total minutes from midnight (0 - 1440).
 * @returns Time string in "HH:MM" format (e.g. "09:00", "17:30", "24:00").
 * @throws Error if minutes is not an integer between 0 and 1440.
 */
export function minutesToHhmm(minutes: number): string {
  if (
    typeof minutes !== "number" ||
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes > 1440
  ) {
    throw new Error(
      `Minutes must be an integer between 0 and 1440. Received: ${minutes}`
    );
  }

  if (minutes === 1440) {
    return "24:00";
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/**
 * Formats minutes from midnight into human-friendly 12-hour format with AM/PM.
 * Example: 540 -> "9:00 AM", 780 -> "1:00 PM", 1050 -> "5:30 PM".
 */
export function formatMinutesTo12h(minutes: number): string {
  if (
    typeof minutes !== "number" ||
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes > 1440
  ) {
    return "";
  }

  if (minutes === 0) return "12:00 AM";
  if (minutes === 1440) return "12:00 AM (next day)";

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;

  return `${displayHours}:${String(mins).padStart(2, "0")} ${period}`;
}
