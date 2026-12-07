import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  ArrowRight,
  Globe,
  ExternalLink,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getBookingByCancelToken } from "@/lib/booking";
import {
  formatDuration,
  formatPrice,
  formatSlotDisplay,
} from "@/lib/booking-dates";
import { cn } from "@/lib/utils";

export const instant = false;

interface ConfirmedPageProps {
  params: Promise<{
    slug: string;
    cancelToken: string;
  }>;
}

export default async function ConfirmedPage({ params }: ConfirmedPageProps) {
  const { slug, cancelToken } = await params;

  // 1. Fetch confirmed booking
  const booking = await getBookingByCancelToken(cancelToken, slug);
  if (!booking) {
    notFound();
  }

  const { tenant, service, customer } = booking;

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
          {/* Success Header */}
          <div className="space-y-3 text-center">
            <div className="bg-accent text-primary mx-auto inline-flex size-14 items-center justify-center rounded-2xl">
              <CheckCircle2 className="size-7" />
            </div>
            <div className="space-y-1.5">
              <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                Appointment Confirmed
              </p>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                You&apos;re all set!
              </h1>
              <p className="text-muted-foreground text-sm">
                Your appointment with{" "}
                <span className="text-foreground font-semibold">
                  {tenant.name}
                </span>{" "}
                has been scheduled and a confirmation has been emailed.
              </p>
            </div>
          </div>

          {/* Receipt Summary */}
          <div className="border-border bg-card overflow-hidden rounded-2xl border shadow-xs">
            <div className="border-border bg-muted/40 flex items-baseline justify-between border-b px-6 py-4">
              <div>
                <span className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                  Service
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

          {/* Cancellation Info Bar */}
          <div className="border-border bg-muted/35 flex flex-col justify-between gap-3 rounded-2xl border px-5 py-4 text-xs sm:flex-row sm:items-center">
            <div>
              <span className="text-foreground block font-semibold">
                Need to cancel or reschedule?
              </span>
              <span className="text-muted-foreground">
                You can cancel online up to 2 hours before your appointment.
              </span>
            </div>
            <Link
              href={`/b/${tenant.slug}/cancel/${booking.cancelToken}`}
              className="text-primary inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"
            >
              <span>Manage Appointment</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/b/${tenant.slug}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 w-full rounded-xl text-center sm:flex-1"
              )}
            >
              Book Another Appointment
            </Link>
            <Link
              href={`/b/${tenant.slug}`}
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "h-11 w-full gap-2 rounded-xl text-center font-semibold sm:flex-1"
              )}
            >
              <span>Return to {tenant.name}</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
