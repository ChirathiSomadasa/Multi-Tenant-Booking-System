import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BookEase - Appointment & Booking Platform",
  description: "Modern multi-tenant appointment scheduling platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
