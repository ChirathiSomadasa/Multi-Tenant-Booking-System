import { describe, it, expect, vi, beforeEach } from "vitest";
import { sendBookingConfirmation } from "./email";

describe("sendBookingConfirmation (src/lib/email.ts)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  it("skips and does not throw when RESEND_API_KEY is missing", async () => {
    delete process.env.RESEND_API_KEY;

    const result = await sendBookingConfirmation({
      to: "customer@example.com",
      customerName: "Jane Doe",
      businessName: "Sunrise Salon",
      serviceName: "Haircut",
      startsAt: new Date("2026-06-15T10:00:00.000Z"),
      timeZone: "UTC",
      tenantSlug: "sunrise-salon",
      cancelToken: "test-token-123",
    });

    expect(result.ok).toBe(true);
    expect(result.skipped).toBe(true);
  });

  it("skips when RESEND_API_KEY is empty whitespace string", async () => {
    process.env.RESEND_API_KEY = "   ";

    const result = await sendBookingConfirmation({
      to: "customer@example.com",
      customerName: "Jane Doe",
      businessName: "Sunrise Salon",
      serviceName: "Haircut",
      startsAt: new Date("2026-06-15T10:00:00.000Z"),
      timeZone: "Asia/Colombo",
      tenantSlug: "sunrise-salon",
      cancelToken: "test-token-123",
    });

    expect(result.ok).toBe(true);
    expect(result.skipped).toBe(true);
  });
});
