import { describe, it, expect, vi, beforeEach } from "vitest";
import { sendBookingConfirmation } from "./email";
import nodemailer from "nodemailer";

describe("sendBookingConfirmation (src/lib/email.ts)", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  it("skips and does not throw when neither SMTP nor RESEND_API_KEY is configured", async () => {
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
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

  it("sends email via Nodemailer when SMTP credentials are provided", async () => {
    process.env.SMTP_USER = "test@gmail.com";
    process.env.SMTP_PASS = "abcdefghijklmnop";
    process.env.EMAIL_FROM = "BookEase <test@gmail.com>";

    const sendMailMock = vi.fn().mockResolvedValue({ messageId: "mock-message-id-123" });
    vi.spyOn(nodemailer, "createTransport").mockReturnValue({
      sendMail: sendMailMock,
    } as unknown as ReturnType<typeof nodemailer.createTransport>);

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
    expect(result.id).toBe("mock-message-id-123");
    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "customer@example.com",
        from: "BookEase <test@gmail.com>",
        subject: "Booking Confirmed: Haircut with Sunrise Salon",
      })
    );
  });
});
