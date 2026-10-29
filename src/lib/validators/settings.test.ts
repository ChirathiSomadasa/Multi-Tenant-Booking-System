import { describe, it, expect } from "vitest";
import {
  updateWorkspaceSchema,
  availabilityRangeSchema,
  weeklyAvailabilitySchema,
} from "./settings";

describe("src/lib/validators/settings.ts", () => {
  describe("updateWorkspaceSchema", () => {
    it("accepts valid name and IANA timezone", () => {
      const result = updateWorkspaceSchema.safeParse({
        name: "Acme Hair Studio",
        timezone: "Asia/Colombo",
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty or whitespace-only name", () => {
      const result = updateWorkspaceSchema.safeParse({
        name: "   ",
        timezone: "UTC",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.name).toBeDefined();
      }
    });

    it("rejects invalid timezone", () => {
      const result = updateWorkspaceSchema.safeParse({
        name: "Acme",
        timezone: "Mars/Olympus_Mons",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.timezone).toBeDefined();
      }
    });
  });

  describe("availabilityRangeSchema", () => {
    it("accepts valid time range (09:00 - 17:00, Mon)", () => {
      const result = availabilityRangeSchema.safeParse({
        dayOfWeek: 1,
        startMinute: 540,
        endMinute: 1020,
      });
      expect(result.success).toBe(true);
    });

    it("rejects endMinute <= startMinute", () => {
      const result = availabilityRangeSchema.safeParse({
        dayOfWeek: 1,
        startMinute: 1020,
        endMinute: 540,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("End time must be after start time");
      }
    });

    it("rejects equal start and end time", () => {
      const result = availabilityRangeSchema.safeParse({
        dayOfWeek: 1,
        startMinute: 540,
        endMinute: 540,
      });
      expect(result.success).toBe(false);
    });

    it("rejects dayOfWeek outside 0-6", () => {
      expect(
        availabilityRangeSchema.safeParse({
          dayOfWeek: 7,
          startMinute: 540,
          endMinute: 1020,
        }).success
      ).toBe(false);

      expect(
        availabilityRangeSchema.safeParse({
          dayOfWeek: -1,
          startMinute: 540,
          endMinute: 1020,
        }).success
      ).toBe(false);
    });

    it("rejects minutes outside 0-1440", () => {
      expect(
        availabilityRangeSchema.safeParse({
          dayOfWeek: 1,
          startMinute: -10,
          endMinute: 1020,
        }).success
      ).toBe(false);

      expect(
        availabilityRangeSchema.safeParse({
          dayOfWeek: 1,
          startMinute: 540,
          endMinute: 1500,
        }).success
      ).toBe(false);
    });
  });

  describe("weeklyAvailabilitySchema", () => {
    it("allows empty weekly availability (business closed)", () => {
      const result = weeklyAvailabilitySchema.safeParse([]);
      expect(result.success).toBe(true);
    });

    it("allows multiple non-overlapping ranges on the same day (e.g. split shift)", () => {
      const result = weeklyAvailabilitySchema.safeParse([
        { dayOfWeek: 1, startMinute: 540, endMinute: 720 }, // 09:00 - 12:00
        { dayOfWeek: 1, startMinute: 780, endMinute: 1020 }, // 13:00 - 17:00
      ]);
      expect(result.success).toBe(true);
    });

    it("allows touching edge ranges (09:00-12:00, 12:00-17:00)", () => {
      const result = weeklyAvailabilitySchema.safeParse([
        { dayOfWeek: 1, startMinute: 540, endMinute: 720 },
        { dayOfWeek: 1, startMinute: 720, endMinute: 1020 },
      ]);
      expect(result.success).toBe(true);
    });

    it("rejects overlapping ranges on the same weekday", () => {
      const result = weeklyAvailabilitySchema.safeParse([
        { dayOfWeek: 2, startMinute: 540, endMinute: 800 },
        { dayOfWeek: 2, startMinute: 700, endMinute: 1020 }, // Overlaps 700-800
      ]);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Overlapping hours on day 2");
      }
    });

    it("allows overlapping times on different weekdays", () => {
      const result = weeklyAvailabilitySchema.safeParse([
        { dayOfWeek: 1, startMinute: 540, endMinute: 1020 },
        { dayOfWeek: 2, startMinute: 540, endMinute: 1020 },
      ]);
      expect(result.success).toBe(true);
    });
  });
});
