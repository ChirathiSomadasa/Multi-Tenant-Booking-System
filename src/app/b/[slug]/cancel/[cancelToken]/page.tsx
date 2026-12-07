import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Calendar, Clock, User, Mail, Phone, Globe } from "lucide-react";
import { getBookingByCancelToken } from "@/lib/booking";
import { canCancel } from "@/lib/cancel";
import {
  formatDuration,
  formatPrice,
  formatSlotDisplay,
} from "@/lib/booking-dates";
import { CancelClient } from "./cancel-client";

export const instant = false;

interface CancelPageProps {
  params: Promise<{
    slug: string;
    cancelToken: string;
  }>;
}

export default async function CancelPage({ params }: CancelPageProps) {
  await connection();

  const { slug, cancelToken } = await params;

  const booking = await getBookingByCancelToken(cancelToken, slug);
  if (!booking) {
    notFound();
  }

  const { tenant, service, customer } = booking;
  const now = new Date();
  const isPast = booking.endsAt.getTime() <= now.getTime();
  const canCancelBooking = canCancel(now, booking.startsAt);

  const dateFormatted = new Intl.DateTimeFormat("en-US", {
    timeZone: tenant.timezone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(booking.startsAt);

  const timeFormatted = `${formatSlotDisplay(
    booking.startsAt,
    tenant.timezone
  )} - ${formatSlotDisplay(booking.endsAt, tenant.timezone)}`;

  const initial = tenant.name.trim().charAt(0).toUpperCase() || "B";

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Header bar */}
      <header className="border-border/80 bg-background/90 sticky top-0 z-20 border-b backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link
            href={`/b/${tenant.slug}`}
            className="flex items-center gap-3 transition-opacity hover:opacity-85"
          >
            <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl text-sm font-bold shadow-xs">
              {initial}
            </div>
            <span className="text-base font-semibold tracking-tight sm:text-lg">
              {tenant.name}
            </span>
          </Link>

          <div className="border-border bg-card text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs">
            <Globe className="text-primary size-3.5" />
            <span className="text-foreground font-medium">
              {tenant.timezone}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-2xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-8">
          <CancelClient
            tenantSlug={tenant.slug}
            cancelToken={booking.cancelToken}
            status={booking.status}
            isPast={isPast}
            canCancelBooking={canCancelBooking}
            tenantName={tenant.name}
          />

          {/* Appointment Summary */}
          <div className="border-border bg-card overflow-hidden rounded-2xl border shadow-xs">
            <div className="border-border bg-muted/40 flex items-baseline justify-between border-b px-6 py-4">
              <div>
                <span className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                  Appointment Summary
                </span>
                <h2 className="text-foreground mt-0.5 text-lg font-semibold">
                  {service.name}
                </h2>
              </div>
              <span className="text-primary text-lg font-semibold tabular-nums">
                {formatPrice(service.priceCents)}
              </span>
            </div>

            <div className="divide-border divide-y px-6">
              <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <div className="bg-accent text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
                    <Calendar className="size-4" />
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs font-medium">
                      Date
                    </span>
                    <span className="text-foreground text-sm font-semibold">
                      {dateFormatted}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-accent text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
                    <Clock className="size-4" />
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs font-medium">
                      Time ({tenant.timezone})
                    </span>
                    <span className="text-foreground text-sm font-semibold tabular-nums">
                      {timeFormatted}
                    </span>
                    <span className="text-muted-foreground block text-xs">
                      {formatDuration(service.durationMin)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 py-5">
                <span className="text-muted-foreground block text-[11px] font-semibold tracking-wider uppercase">
                  Customer Details
                </span>
                <div className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
                  <div className="text-foreground flex items-center gap-2">
                    <User className="text-muted-foreground size-4" />
                    <span>{customer.name}</span>
                  </div>
                  <div className="text-foreground flex items-center gap-2">
                    <Mail className="text-muted-foreground size-4" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                  {customer.phone && (
                    <div className="text-foreground flex items-center gap-2">
                      <Phone className="text-muted-foreground size-4" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
