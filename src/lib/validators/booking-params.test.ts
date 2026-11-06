import { describe, it, expect } from "vitest";
import { bookingSearchParamsSchema } from "./booking-params";

describe("src/lib/validators/booking-params.ts", () => {
  it("accepts valid service and date", () => {
    const result = bookingSearchParamsSchema.safeParse({
      service: "srv_12345",
      date: "2026-06-15",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid service without date", () => {
    const result = bookingSearchParamsSchema.safeParse({
      service: "srv_12345",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty service ID", () => {
    const result = bookingSearchParamsSchema.safeParse({
      service: "   ",
      date: "2026-06-15",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid date format", () => {
    const result = bookingSearchParamsSchema.safeParse({
      service: "srv_12345",
      date: "15-06-2026",
    });
    expect(result.success).toBe(false);

    expect(
      bookingSearchParamsSchema.safeParse({
        service: "srv_12345",
        date: "2026/06/15",
      }).success
    ).toBe(false);
  });
});
