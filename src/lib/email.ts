import nodemailer from "nodemailer";
import { Resend } from "resend";

export interface SendBookingConfirmationParams {
  to: string;
  customerName: string;
  businessName: string;
  serviceName: string;
  startsAt: Date;
  timeZone: string;
  tenantSlug: string;
  cancelToken: string;
}

export interface SendEmailResult {
  ok: boolean;
  skipped?: boolean;
  id?: string;
  error?: string;
}

/**
 * Sends a booking confirmation email to the customer.
 *
 * Supported providers:
 * 1. Nodemailer via Gmail SMTP (SMTP_USER + SMTP_PASS) - 100% free, sends to any recipient without domain verification.
 * 2. Resend API (RESEND_API_KEY) - optional alternative.
 *
 * Fallback behavior:
 * - If neither SMTP nor Resend is configured, logs a notice and skips without throwing.
 */
export async function sendBookingConfirmation({
  to,
  customerName,
  businessName,
  serviceName,
  startsAt,
  timeZone,
  tenantSlug,
  cancelToken,
}: SendBookingConfirmationParams): Promise<SendEmailResult> {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const resendApiKey = process.env.RESEND_API_KEY;

  const hasSmtp = Boolean(
    smtpUser &&
      smtpPass &&
      smtpUser.trim() !== "" &&
      smtpPass.trim() !== ""
  );
  const hasResend = Boolean(resendApiKey && resendApiKey.trim() !== "");

  if (!hasSmtp && !hasResend) {
    console.log(
      `[email] Neither SMTP_USER/SMTP_PASS nor RESEND_API_KEY is configured. Skipping confirmation email to ${to} for ${businessName}.`
    );
    return { ok: true, skipped: true };
  }

  const from = process.env.EMAIL_FROM || smtpUser || "onboarding@resend.dev";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const cancelUrl = `${baseUrl.replace(/\/$/, "")}/b/${tenantSlug}/cancel/${cancelToken}`;

  // Format date and time in tenant timezone
  let formattedDateTime: string;
  try {
    formattedDateTime = new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(startsAt);
  } catch {
    formattedDateTime = startsAt.toUTCString();
  }

  const subject = `Booking Confirmed: ${serviceName} with ${businessName}`;
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmed</title>
</head>
<body style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #faf8f5; margin: 0; padding: 24px; color: #0c0a09;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e7e2da; overflow: hidden; box-shadow: 0 4px 12px rgba(12, 10, 9, 0.05);">
    <div style="height: 4px; background-color: #047857;"></div>
    <div style="padding: 32px;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; background-color: #ecfdf5; color: #065f46; font-size: 13px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; letter-spacing: 0.01em;">
          ${businessName}
        </span>
      </div>

      <h1 style="font-size: 24px; font-weight: 700; color: #0c0a09; margin: 0 0 10px 0; letter-spacing: -0.02em;">Booking Confirmed!</h1>
      <p style="font-size: 15px; color: #57534e; margin: 0 0 24px 0; line-height: 1.55;">
        Hello ${customerName}, your appointment has been scheduled successfully.
      </p>

      <div style="background-color: #f3efe8; border: 1px solid #e7e2da; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <div style="margin-bottom: 14px;">
          <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #57534e; display: block; margin-bottom: 4px;">Service</span>
          <span style="font-size: 16px; font-weight: 700; color: #0c0a09;">${serviceName}</span>
        </div>
        <div>
          <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #57534e; display: block; margin-bottom: 4px;">Date &amp; Time (${timeZone})</span>
          <span style="font-size: 16px; font-weight: 700; color: #0c0a09;">${formattedDateTime}</span>
        </div>
      </div>

      <div style="border-top: 1px solid #e7e2da; padding-top: 24px;">
        <p style="font-size: 14px; color: #57534e; margin: 0 0 16px 0; line-height: 1.55;">
          Need to cancel or reschedule? You can cancel your appointment online up to 2 hours before the scheduled time.
        </p>
        <a href="${cancelUrl}" style="display: inline-block; background-color: #047857; color: #ffffff; text-decoration: none; padding: 11px 20px; border-radius: 10px; font-size: 14px; font-weight: 600;">
          Manage or Cancel Appointment
        </a>
        <p style="font-size: 12px; color: #78716c; margin: 16px 0 0 0; word-break: break-all; line-height: 1.5;">
          Or copy and paste this link into your browser:<br>
          <a href="${cancelUrl}" style="color: #047857; text-decoration: underline;">${cancelUrl}</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();

  // Option 1: Send via Nodemailer (Gmail SMTP)
  if (hasSmtp && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: smtpUser.trim(),
          pass: smtpPass.trim().replace(/\s+/g, ""),
        },
      });

      const info = await transporter.sendMail({
        from,
        to,
        subject,
        html: htmlContent,
      });

      return { ok: true, id: info.messageId };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[email] Nodemailer SMTP error:", message);
      return { ok: false, error: message };
    }
  }

  // Option 2: Send via Resend API
  if (hasResend && resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      const { data, error } = await resend.emails.send({
        from,
        to,
        subject,
        html: htmlContent,
      });

      if (error) {
        console.error("[email] Resend API error:", error);
        return { ok: false, error: error.message };
      }

      return { ok: true, id: data?.id };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[email] Unexpected error sending email via Resend:", message);
      return { ok: false, error: message };
    }
  }

  return { ok: true, skipped: true };
}
