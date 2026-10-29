import { z } from "zod";

/**
 * Zod schema for updating workspace name and timezone (owner-only).
 * The workspace slug is permanent/read-only.
 */
export const updateWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Workspace name is required")
    .max(100, "Workspace name cannot exceed 100 characters"),
  timezone: z
    .string()
    .trim()
    .min(1, "Timezone is required")
    .refine(
      (tz) => {
        try {
          Intl.DateTimeFormat(undefined, { timeZone: tz });
          return true;
        } catch {
          return false;
        }
      },
      {
        message: "Please select a valid IANA timezone",
      }
    ),
});

export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;

/**
 * Zod schema for an individual availability time range.
 * Stored as startMinute and endMinute from local midnight (0 to 1440).
 */
export const availabilityRangeSchema = z
  .object({
    dayOfWeek: z
      .number()
      .int("Day of week must be an integer")
      .min(0, "Day of week must be between 0 (Sunday) and 6 (Saturday)")
      .max(6, "Day of week must be between 0 (Sunday) and 6 (Saturday)"),
    startMinute: z
      .number()
      .int("Start minute must be an integer")
      .min(0, "Start minute must be between 0 and 1440")
      .max(1440, "Start minute cannot exceed 1440"),
    endMinute: z
      .number()
      .int("End minute must be an integer")
      .min(0, "End minute must be between 0 and 1440")
      .max(1440, "End minute cannot exceed 1440"),
  })
  .refine((range) => range.endMinute > range.startMinute, {
    message: "End time must be after start time",
    path: ["endMinute"],
  });

export type AvailabilityRangeInput = z.infer<typeof availabilityRangeSchema>;

/**
 * Zod schema for a full weekly availability set.
 * Validates that within each weekday (0-6), time ranges do not overlap.
 */
export const weeklyAvailabilitySchema = z
  .array(availabilityRangeSchema)
  .superRefine((ranges, ctx) => {
    // Group ranges by dayOfWeek to check overlaps
    const byDay: Record<
      number,
      { startMinute: number; endMinute: number; originalIndex: number }[]
    > = {};

    ranges.forEach((range, idx) => {
      if (!byDay[range.dayOfWeek]) {
        byDay[range.dayOfWeek] = [];
      }
      byDay[range.dayOfWeek].push({
        startMinute: range.startMinute,
        endMinute: range.endMinute,
        originalIndex: idx,
      });
    });

    for (const [dayStr, dayRanges] of Object.entries(byDay)) {
      const day = Number(dayStr);
      // Sort ranges by startMinute ascending
      dayRanges.sort((a, b) => a.startMinute - b.startMinute);

      for (let i = 0; i < dayRanges.length - 1; i++) {
        const current = dayRanges[i];
        const next = dayRanges[i + 1];

        // An overlap occurs if the earlier range ends AFTER the next range begins.
        // Touching edges (e.g. 09:00-12:00 and 12:00-17:00) are permitted.
        if (current.endMinute > next.startMinute) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Overlapping hours on day ${day} (${current.startMinute}-${current.endMinute} overlaps with ${next.startMinute}-${next.endMinute})`,
            path: [next.originalIndex],
          });
        }
      }
    }
  });

export type WeeklyAvailabilityInput = z.infer<typeof weeklyAvailabilitySchema>;
