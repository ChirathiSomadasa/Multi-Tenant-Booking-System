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
 * Sends a booking confirmation email to the customer using Resend.
 *
 * Fallback behavior:
 * - If RESEND_API_KEY is not configured, logs a notice and skips without throwing.
 * - From address defaults to process.env.EMAIL_FROM or 'onboarding@resend.dev'.
 * - App URL defaults to process.env.NEXT_PUBLIC_APP_URL or 'http://localhost:3000'.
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
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey || apiKey.trim() === "") {
    console.log(
      `[email] RESEND_API_KEY is missing. Skipping confirmation email to ${to} for ${businessName}.`
    );
    return { ok: true, skipped: true };
  }

  const from = process.env.EMAIL_FROM || "onboarding@resend.dev";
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

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmed</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 24px; color: #111827;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e5e7eb; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <div style="margin-bottom: 24px;">
      <h2 style="font-size: 20px; font-weight: 800; color: #2563eb; margin: 0;">${businessName}</h2>
    </div>
    
    <h1 style="font-size: 24px; font-weight: 700; margin: 0 0 12px 0;">Booking Confirmed!</h1>
    <p style="font-size: 15px; color: #4b5563; margin: 0 0 24px 0; line-height: 1.5;">
      Hello ${customerName}, your appointment has been scheduled successfully.
    </p>

    <div style="background-color: #f3f4f6; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <div style="margin-bottom: 12px;">
        <span style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #6b7280; display: block;">Service</span>
        <span style="font-size: 16px; font-weight: 700; color: #111827;">${serviceName}</span>
      </div>
      <div>
        <span style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #6b7280; display: block;">Date & Time (${timeZone})</span>
        <span style="font-size: 16px; font-weight: 700; color: #111827;">${formattedDateTime}</span>
      </div>
    </div>

    <div style="border-top: 1px solid #e5e7eb; padding-top: 24px;">
      <p style="font-size: 14px; color: #4b5563; margin: 0 0 16px 0; line-height: 1.5;">
        Need to cancel or reschedule? You can cancel your appointment online up to 2 hours before the scheduled time.
      </p>
      <a href="${cancelUrl}" style="display: inline-block; background-color: #ef4444; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 600;">
        Manage or Cancel Appointment
      </a>
      <p style="font-size: 12px; color: #9ca3af; margin: 16px 0 0 0; word-break: break-all;">
        Or copy and paste this link into your browser: <br>${cancelUrl}
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject: `Booking Confirmed: ${serviceName} with ${businessName}`,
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
