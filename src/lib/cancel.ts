/**
 * Pure helper function determining whether an appointment can be cancelled.
 * Customers are permitted to cancel up to 2 hours (120 minutes) prior to the scheduled start time.
 *
 * @param now - Current reference time.
 * @param startsAt - Scheduled appointment start time.
 * @returns boolean - True if the appointment start time is at least 2 hours in the future from now.
 */
export function canCancel(now: Date, startsAt: Date): boolean {
  const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
  return startsAt.getTime() - now.getTime() >= TWO_HOURS_MS;
}
