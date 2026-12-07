import * as React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Globe } from "lucide-react";
import { getTenantBySlug } from "@/lib/tenants";
import { getServiceById } from "@/lib/services";
import { getSlotsForDay } from "@/lib/slots";
import { getNext30Days, getTenantTodayString } from "@/lib/booking-dates";
import { bookingSearchParamsSchema } from "@/lib/validators/booking-params";
import { BookingClient } from "./booking-client";

export const instant = false;

interface BookPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function BookPage({ params, searchParams }: BookPageProps) {
  const { slug } = await params;
  const rawParams = await searchParams;

  // 1. Look up tenant by slug
  const tenant = await getTenantBySlug(slug);
  if (!tenant) {
    notFound();
  }

  // 2. Validate search parameters using Zod
  const validation = bookingSearchParamsSchema.safeParse({
    service: typeof rawParams.service === "string" ? rawParams.service : "",
    date: typeof rawParams.date === "string" ? rawParams.date : undefined,
    slot: typeof rawParams.slot === "string" ? rawParams.slot : undefined,
  });

  if (!validation.success) {
    redirect(`/b/${tenant.slug}`);
  }

  const { service: serviceId, date: requestedDate } = validation.data;

  // 3. Strictly lookup service scoped to this tenant
  const service = await getServiceById(tenant.id, serviceId);
  if (!service || !service.active) {
    notFound();
  }

  // 4. Generate next 30 days in tenant timezone
  const days = getNext30Days(tenant.timezone);

  // 5. Determine active selected date (defaults to tenant local today)
  const todayStr = getTenantTodayString(tenant.timezone);
  const selectedDate = requestedDate || todayStr;

  // 6. Query available slots for the selected date
  const slots = await getSlotsForDay(tenant.id, service.id, selectedDate);
  const slotIsoStrings = slots.map((s) => s.toISOString());

  const initial = tenant.name.trim().charAt(0).toUpperCase() || "B";

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Header bar */}
      <header className="border-border/80 bg-background/90 sticky top-0 z-20 border-b backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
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
            <span className="hidden sm:inline">Timezone:</span>
            <span className="text-foreground font-medium">
              {tenant.timezone}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <React.Suspense
          fallback={
            <div className="text-muted-foreground animate-pulse py-20 text-center text-sm">
              Loading calendar and available times...
            </div>
          }
        >
          <BookingClient
            tenant={{
              id: tenant.id,
              name: tenant.name,
              slug: tenant.slug,
              timezone: tenant.timezone,
            }}
            service={{
              id: service.id,
              name: service.name,
              durationMin: service.durationMin,
              priceCents: service.priceCents,
            }}
            days={days}
            selectedDate={selectedDate}
            slotIsoStrings={slotIsoStrings}
          />
        </React.Suspense>
      </main>

      {/* Footer */}
      <footer className="border-border text-muted-foreground border-t py-6 text-center text-xs">
        <p>
          Powered by{" "}
          <Link
            href="/"
            className="text-foreground hover:text-primary font-semibold transition-colors"
          >
            BookEase
          </Link>
        </p>
      </footer>
    </div>
  );
}
