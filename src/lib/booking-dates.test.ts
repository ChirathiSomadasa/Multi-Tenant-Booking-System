import { describe, it, expect } from "vitest";
import {
  getTenantTodayString,
  getNext30Days,
  formatSlotDisplay,
  formatPrice,
  formatDuration,
} from "./booking-dates";

describe("src/lib/booking-dates.ts", () => {
  it("getTenantTodayString returns YYYY-MM-DD for timezone", () => {
    // 2026-03-29 01:00 UTC is 06:30 AM in Colombo (2026-03-29)
    const testDate = new Date("2026-03-29T01:00:00Z");
    expect(getTenantTodayString("Asia/Colombo", testDate)).toBe("2026-03-29");
  });

  it("getNext30Days generates exactly 30 days starting with isToday = true", () => {
    const testDate = new Date("2026-06-15T12:00:00Z");
    const days = getNext30Days("UTC", testDate);

    expect(days).toHaveLength(30);
    expect(days[0].isToday).toBe(true);
    expect(days[0].dateStr).toBe("2026-06-15");
    expect(days[0].dayName).toBe("Mon");
    expect(days[1].isToday).toBe(false);
    expect(days[1].dateStr).toBe("2026-06-16");
    expect(days[29].dateStr).toBe("2026-07-14");
  });

  it("formatSlotDisplay formats UTC date in target timezone", () => {
    const slot = new Date("2026-06-15T09:30:00Z");
    expect(formatSlotDisplay(slot, "UTC")).toBe("9:30 AM");
    expect(formatSlotDisplay(slot, "America/New_York")).toBe("5:30 AM"); // UTC-4 in summer EDT
  });

  it("formatPrice formats priceCents into decimal string", () => {
    expect(formatPrice(0)).toBe("Rs. 0.00");
    expect(formatPrice(2500)).toBe("Rs. 25.00");
    expect(formatPrice(4550)).toBe("Rs. 45.50");
  });

  it("formatDuration formats minutes into min or h/min", () => {
    expect(formatDuration(30)).toBe("30 min");
    expect(formatDuration(60)).toBe("1 h");
    expect(formatDuration(90)).toBe("1 h 30 min");
    expect(formatDuration(120)).toBe("2 h");
  });
});
