import { describe, it, expect } from "vitest";
import {
  updateBookingStatusSchema,
  listBookingsQuerySchema,
} from "./bookings";

describe("updateBookingStatusSchema", () => {
  it("accepts valid status updates", () => {
    const valid = {
      bookingId: "bkg_123",
      status: "COMPLETED",
    };
    const res = updateBookingStatusSchema.safeParse(valid);
    expect(res.success).toBe(true);
  });

  it("rejects invalid status", () => {
    const invalid = {
      bookingId: "bkg_123",
      status: "INVALID_STATUS",
    };
    const res = updateBookingStatusSchema.safeParse(invalid);
    expect(res.success).toBe(false);
  });

  it("rejects empty bookingId", () => {
    const invalid = {
      bookingId: "   ",
      status: "COMPLETED",
    };
    const res = updateBookingStatusSchema.safeParse(invalid);
    expect(res.success).toBe(false);
  });
});

describe("listBookingsQuerySchema", () => {
  it("defaults to ALL status and page 1", () => {
    const res = listBookingsQuerySchema.safeParse({});
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.status).toBe("ALL");
      expect(res.data.page).toBe(1);
      expect(res.data.pageSize).toBe(20);
    }
  });

  it("coerces page strings to numbers", () => {
    const res = listBookingsQuerySchema.safeParse({
      page: "3",
      pageSize: "25",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.page).toBe(3);
      expect(res.data.pageSize).toBe(25);
    }
  });

  it("rejects negative page numbers", () => {
    const res = listBookingsQuerySchema.safeParse({
      page: "-1",
    });
    expect(res.success).toBe(false);
  });
});
