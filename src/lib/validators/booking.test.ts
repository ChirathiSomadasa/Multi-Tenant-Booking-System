import { describe, it, expect } from "vitest";
import { createBookingSchema } from "./booking";

describe("createBookingSchema validator (src/lib/validators/booking.ts)", () => {
  const validPayload = {
    tenantSlug: "acme-salon",
    serviceId: "srv_12345",
    startsAtISO: "2026-06-15T10:00:00.000Z",
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "+1234567890",
  };

  it("accepts valid booking input", () => {
    const result = createBookingSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Jane Doe");
      expect(result.data.email).toBe("jane@example.com");
    }
  });

  it("accepts empty or omitted phone", () => {
    const withoutPhone = { ...validPayload, phone: undefined };
    const resultWithout = createBookingSchema.safeParse(withoutPhone);
    expect(resultWithout.success).toBe(true);

    const emptyPhone = { ...validPayload, phone: "" };
    const resultEmpty = createBookingSchema.safeParse(emptyPhone);
    expect(resultEmpty.success).toBe(true);
  });

  it("rejects empty tenantSlug", () => {
    const result = createBookingSchema.safeParse({
      ...validPayload,
      tenantSlug: "   ",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty serviceId", () => {
    const result = createBookingSchema.safeParse({
      ...validPayload,
      serviceId: " ",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid startsAtISO", () => {
    const result = createBookingSchema.safeParse({
      ...validPayload,
      startsAtISO: "not-a-date",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short name (< 2 characters)", () => {
    const result = createBookingSchema.safeParse({
      ...validPayload,
      name: "J",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email address", () => {
    const result = createBookingSchema.safeParse({
      ...validPayload,
      email: "not-an-email",
    });
    expect(result.success).toBe(false);
  });
});
