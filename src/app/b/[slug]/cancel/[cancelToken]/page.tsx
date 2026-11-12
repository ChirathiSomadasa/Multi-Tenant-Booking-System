import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Globe,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getBookingByCancelToken } from "@/lib/booking";
import { canCancel } from "@/lib/cancel";
import { formatPrice, formatSlotDisplay } from "@/lib/booking-dates";
import { CancelClient } from "./cancel-client";

export const instant = false;

interface CancelPageProps {
  params: Promise<{
    slug: string;
    cancelToken: string;
  }>;
}

export default async function CancelPage({ params }: CancelPageProps) {
  // Indicate to Next.js 16 that rendering depends on request-time current date
  await connection();

  const { slug, cancelToken } = await params;

  // 1. Fetch booking by token scoped to this tenant slug
  const booking = await getBookingByCancelToken(cancelToken, slug);
  if (!booking) {
    notFound();
  }

  const { tenant, service, customer } = booking;
  const now = new Date();
  const isPast = booking.endsAt.getTime() <= now.getTime();
  const canCancelBooking = canCancel(now, booking.startsAt);

  // Format date in tenant timezone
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

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header bar */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-md sticky top-0 z-20">
        <div className="container mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link
            href={`/b/${tenant.slug}`}
            className="flex items-center gap-2.5 hover:opacity-85 transition-opacity"
          >
            <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-sm">
              <Calendar className="size-4" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">
              {tenant.name}
            </span>
          </Link>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Globe className="size-3.5 text-primary" />
            <span className="font-medium text-foreground">{tenant.timezone}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-2xl flex-1 px-4 py-10 sm:px-6">
        <div className="space-y-6">
          {/* Interactive Cancel State Client */}
          <CancelClient
            tenantSlug={tenant.slug}
            cancelToken={booking.cancelToken}
            status={booking.status}
            isPast={isPast}
            canCancelBooking={canCancelBooking}
            tenantName={tenant.name}
          />

          {/* Appointment Details Card */}
          <Card className="border-border/70 shadow-sm overflow-hidden">
            <div className="border-b border-border/60 bg-muted/30 px-6 py-4">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Appointment Summary
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <h2 className="text-lg font-bold text-foreground">{service.name}</h2>
                <span className="text-base font-extrabold text-primary">
                  {formatPrice(service.priceCents)}
                </span>
              </div>
            </div>

            <CardContent className="p-6 space-y-4">
              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-border/60">
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Calendar className="size-4" />
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block font-medium">Date</span>
                    <span className="text-sm font-semibold text-foreground">{dateFormatted}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="size-4" />
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block font-medium">Time ({tenant.timezone})</span>
                    <span className="text-sm font-semibold text-foreground">{timeFormatted}</span>
                    <span className="text-xs text-muted-foreground block">
                      {service.durationMin} minutes
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                  Customer Details
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-foreground">
                    <User className="size-4 text-muted-foreground" />
                    <span>{customer.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-foreground">
                    <Mail className="size-4 text-muted-foreground" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                  {customer.phone && (
                    <div className="flex items-center gap-2 text-foreground">
                      <Phone className="size-4 text-muted-foreground" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
