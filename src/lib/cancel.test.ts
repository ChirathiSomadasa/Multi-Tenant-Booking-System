import { describe, it, expect } from "vitest";
import { canCancel } from "./cancel";

describe("canCancel pure function (src/lib/cancel.ts)", () => {
  const baseNow = new Date("2026-06-15T10:00:00.000Z");

  it("allows cancellation when appointment is more than 2 hours in future", () => {
    // 3 hours ahead
    const startsAt = new Date("2026-06-15T13:00:00.000Z");
    expect(canCancel(baseNow, startsAt)).toBe(true);
  });

  it("allows cancellation when appointment is several days in future", () => {
    const startsAt = new Date("2026-06-20T10:00:00.000Z");
    expect(canCancel(baseNow, startsAt)).toBe(true);
  });

  it("allows cancellation at exactly 2 hours (120 minutes) before start", () => {
    // Exactly 2 hours ahead
    const startsAt = new Date("2026-06-15T12:00:00.000Z");
    expect(canCancel(baseNow, startsAt)).toBe(true);
  });

  it("disallows cancellation when under 2 hours before start (e.g. 119 minutes)", () => {
    // 1 hour 59 minutes ahead
    const startsAt = new Date("2026-06-15T11:59:00.000Z");
    expect(canCancel(baseNow, startsAt)).toBe(false);
  });

  it("disallows cancellation when 30 minutes before start", () => {
    const startsAt = new Date("2026-06-15T10:30:00.000Z");
    expect(canCancel(baseNow, startsAt)).toBe(false);
  });

  it("disallows cancellation when appointment is already happening now", () => {
    const startsAt = new Date(baseNow.getTime());
    expect(canCancel(baseNow, startsAt)).toBe(false);
  });

  it("disallows cancellation when appointment is in the past", () => {
    const pastStartsAt = new Date("2026-06-15T09:00:00.000Z");
    expect(canCancel(baseNow, pastStartsAt)).toBe(false);
  });
});
