import { describe, it, expect } from "vitest";
import { getAvailableSlots } from "./availability";

describe("src/lib/availability.ts - getAvailableSlots", () => {
  it("normal day: generates slots within working window when no busy bookings exist", () => {
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [{ startMinute: 540, endMinute: 660 }], // 09:00 to 11:00 UTC
      busy: [],
      serviceDurationMin: 30,
      bufferMin: 0,
      stepMin: 30,
      now: new Date("2026-06-15T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-06-15T09:00:00.000Z",
      "2026-06-15T09:30:00.000Z",
      "2026-06-15T10:00:00.000Z",
      "2026-06-15T10:30:00.000Z",
    ]);
  });

  it("no windows: returns empty array when workspace has no availability windows", () => {
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [],
      busy: [],
      serviceDurationMin: 30,
      bufferMin: 0,
      stepMin: 15,
      now: new Date("2026-06-15T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots).toEqual([]);
  });

  it("fully booked: returns empty array when busy interval covers the entire window", () => {
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [{ startMinute: 540, endMinute: 660 }], // 09:00 to 11:00
      busy: [
        {
          startsAt: new Date("2026-06-15T09:00:00Z"),
          endsAt: new Date("2026-06-15T11:00:00Z"),
        },
      ],
      serviceDurationMin: 30,
      bufferMin: 0,
      stepMin: 15,
      now: new Date("2026-06-15T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots).toEqual([]);
  });

  it("booking in the middle splits a window: slots generated before and after booking", () => {
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [{ startMinute: 540, endMinute: 720 }], // 09:00 to 12:00
      busy: [
        {
          startsAt: new Date("2026-06-15T10:00:00Z"),
          endsAt: new Date("2026-06-15T11:00:00Z"),
        },
      ],
      serviceDurationMin: 30,
      bufferMin: 0,
      stepMin: 30,
      now: new Date("2026-06-15T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-06-15T09:00:00.000Z",
      "2026-06-15T09:30:00.000Z",
      "2026-06-15T11:00:00.000Z",
      "2026-06-15T11:30:00.000Z",
    ]);
  });

  it("buffer: respects bufferMin when checking busy intervals and window boundaries", () => {
    // Window: 09:00 to 11:00 UTC (540 to 660)
    // Duration: 30 min, Buffer: 15 min -> Slot occupies 45 min
    // Busy booking: 09:45 to 10:30 UTC
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [{ startMinute: 540, endMinute: 660 }],
      busy: [
        {
          startsAt: new Date("2026-06-15T09:45:00Z"),
          endsAt: new Date("2026-06-15T10:30:00Z"),
        },
      ],
      serviceDurationMin: 30,
      bufferMin: 15,
      stepMin: 15,
      now: new Date("2026-06-15T00:00:00Z"),
      minNoticeMin: 60,
    });

    // 09:00: 09:00 - 09:45 (touches busy start 09:45) -> valid
    // 09:15: 09:15 - 10:00 overlaps 09:45-10:30 -> invalid
    // 09:30: 09:30 - 10:15 overlaps -> invalid
    // 09:45: 09:45 - 10:30 overlaps -> invalid
    // 10:00: 10:00 - 10:45 overlaps -> invalid
    // 10:15: 10:15 - 11:00 overlaps -> invalid
    // 10:30: 10:30 - 11:15 (buffer exceeds 11:00 window) -> invalid
    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-06-15T09:00:00.000Z",
    ]);
  });

  it("duration longer than any gap: returns empty array when gaps are too small", () => {
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [{ startMinute: 540, endMinute: 1020 }], // 09:00 to 17:00
      busy: [
        {
          startsAt: new Date("2026-06-15T09:00:00Z"),
          endsAt: new Date("2026-06-15T12:00:00Z"),
        },
        {
          startsAt: new Date("2026-06-15T12:30:00Z"),
          endsAt: new Date("2026-06-15T17:00:00Z"),
        },
      ],
      serviceDurationMin: 45, // Gap is only 30 min (12:00-12:30)
      bufferMin: 0,
      stepMin: 15,
      now: new Date("2026-06-15T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots).toEqual([]);
  });

  it("past slots dropped: filters out slots earlier than now + minNoticeMin", () => {
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [{ startMinute: 540, endMinute: 720 }], // 09:00 to 12:00 UTC
      busy: [],
      serviceDurationMin: 30,
      bufferMin: 0,
      stepMin: 30,
      now: new Date("2026-06-15T09:15:00Z"), // now is 09:15
      minNoticeMin: 60, // Minimum notice 60 min -> cannot book before 10:15
    });

    // 09:00, 09:30, 10:00 dropped (< 10:15)
    // 10:30, 11:00, 11:30 kept (>= 10:15)
    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-06-15T10:30:00.000Z",
      "2026-06-15T11:00:00.000Z",
      "2026-06-15T11:30:00.000Z",
    ]);
  });

  it("back-to-back bookings: allowed at touching edges", () => {
    const slots = getAvailableSlots({
      date: "2026-06-15",
      timeZone: "UTC",
      windows: [{ startMinute: 540, endMinute: 780 }], // 09:00 to 13:00
      busy: [
        {
          startsAt: new Date("2026-06-15T09:00:00Z"),
          endsAt: new Date("2026-06-15T10:00:00Z"),
        },
        {
          startsAt: new Date("2026-06-15T10:00:00Z"),
          endsAt: new Date("2026-06-15T11:00:00Z"),
        },
      ],
      serviceDurationMin: 60,
      bufferMin: 0,
      stepMin: 60,
      now: new Date("2026-06-15T00:00:00Z"),
      minNoticeMin: 60,
    });

    // 11:00 touches 10:00-11:00 booking, and 12:00 fits before 13:00
    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-06-15T11:00:00.000Z",
      "2026-06-15T12:00:00.000Z",
    ]);
  });

  it("DST-change day: Europe/London spring forward (2026-03-29)", () => {
    // On 2026-03-29, UK springs forward at 01:00 UTC (GMT+0 -> BST GMT+1)
    // 09:00 local time in London is 08:00 UTC
    const slots = getAvailableSlots({
      date: "2026-03-29",
      timeZone: "Europe/London",
      windows: [{ startMinute: 540, endMinute: 720 }], // 09:00 to 12:00 local
      busy: [],
      serviceDurationMin: 60,
      bufferMin: 0,
      stepMin: 60,
      now: new Date("2026-03-28T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-03-29T08:00:00.000Z", // 09:00 BST
      "2026-03-29T09:00:00.000Z", // 10:00 BST
      "2026-03-29T10:00:00.000Z", // 11:00 BST
    ]);
  });

  it("DST-change day: Europe/London fall back (2026-10-25)", () => {
    // On 2026-10-25, UK falls back at 02:00 BST (BST GMT+1 -> GMT+0)
    // 09:00 local time in London is 09:00 UTC
    const slots = getAvailableSlots({
      date: "2026-10-25",
      timeZone: "Europe/London",
      windows: [{ startMinute: 540, endMinute: 720 }], // 09:00 to 12:00 local
      busy: [],
      serviceDurationMin: 60,
      bufferMin: 0,
      stepMin: 60,
      now: new Date("2026-10-24T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-10-25T09:00:00.000Z", // 09:00 GMT
      "2026-10-25T10:00:00.000Z", // 10:00 GMT
      "2026-10-25T11:00:00.000Z", // 11:00 GMT
    ]);
  });

  it("no-DST zone: Asia/Colombo (UTC+05:30 constant offset)", () => {
    // Colombo is always UTC+05:30.
    // 09:00 local time is 03:30 UTC
    const slots = getAvailableSlots({
      date: "2026-03-29",
      timeZone: "Asia/Colombo",
      windows: [{ startMinute: 540, endMinute: 720 }], // 09:00 to 12:00 local
      busy: [],
      serviceDurationMin: 60,
      bufferMin: 0,
      stepMin: 60,
      now: new Date("2026-03-28T00:00:00Z"),
      minNoticeMin: 60,
    });

    expect(slots.map((d) => d.toISOString())).toEqual([
      "2026-03-29T03:30:00.000Z", // 09:00 Colombo
      "2026-03-29T04:30:00.000Z", // 10:00 Colombo
      "2026-03-29T05:30:00.000Z", // 11:00 Colombo
    ]);
  });
});
