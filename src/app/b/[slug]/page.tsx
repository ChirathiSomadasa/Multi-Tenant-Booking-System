import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  Clock,
  Globe,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { getTenantBySlug } from "@/lib/tenants";
import { listServices } from "@/lib/services";
import { formatDuration, formatPrice } from "@/lib/booking-dates";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const instant = false;

interface PublicTenantPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PublicTenantPage({
  params,
}: PublicTenantPageProps) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  const services = await listServices(tenant.id, false);
  const initial = tenant.name.trim().charAt(0).toUpperCase() || "B";

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Sticky Top Header */}
      <header className="border-border/80 bg-background/90 sticky top-0 z-20 border-b backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl text-sm font-bold shadow-xs">
              {initial}
            </div>
            <span className="text-base font-semibold tracking-tight sm:text-lg">
              {tenant.name}
            </span>
          </div>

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
      <main className="container mx-auto max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Introductory Split Section */}
        <section className="grid items-center gap-8 pb-12 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="bg-accent text-accent-foreground inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
              <span className="bg-primary size-1.5 rounded-full" />
              <span>Online Scheduling Open</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
                Book an appointment with {tenant.name}
              </h1>
              <p className="text-muted-foreground max-w-xl text-sm leading-relaxed sm:text-base">
                Browse available services below, pick a date and open time slot
                in {tenant.timezone}, and receive instant confirmation—no
                account needed.
              </p>
            </div>

            {/* Contextual Trust Highlights */}
            <div className="text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-1 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="text-primary size-4" />
                <span>Instant confirmation</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="text-primary size-4" />
                <span>No account required</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="text-primary size-4" />
                <span>Free cancel up to 2h prior</span>
              </span>
            </div>
          </div>

          {/* Reception Atmosphere Visual */}
          <div className="lg:col-span-5">
            <div className="border-border bg-card relative aspect-[16/10] w-full overflow-hidden rounded-2xl border shadow-sm">
              <Image
                src="/hero/hero-main.webp"
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
              />
              <div className="absolute right-4 bottom-3.5 left-4 flex items-center justify-between text-xs text-white">
                <span className="font-semibold">
                  {services.length}{" "}
                  {services.length === 1 ? "service" : "services"} available
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] backdrop-blur-sm">
                  {tenant.timezone}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Services Directory */}
        <section
          aria-labelledby="services-heading"
          className="border-border border-t pt-10"
        >
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2
                id="services-heading"
                className="text-foreground text-xl font-semibold tracking-tight sm:text-2xl"
              >
                Select a service
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Choose a service to view available dates and appointment times.
              </p>
            </div>
            {services.length > 0 && (
              <span className="text-muted-foreground text-xs font-medium tabular-nums">
                Showing {services.length}{" "}
                {services.length === 1 ? "service" : "services"}
              </span>
            )}
          </div>

          {services.length === 0 ? (
            <div className="border-border bg-card rounded-2xl border p-12 text-center">
              <div className="bg-muted text-muted-foreground mx-auto mb-4 flex size-12 items-center justify-center rounded-xl">
                <Calendar className="size-6" />
              </div>
              <h3 className="text-base font-semibold">
                No services currently available
              </h3>
              <p className="text-muted-foreground mx-auto mt-1.5 max-w-sm text-sm">
                {tenant.name} has not published any services for online booking
                yet. Please check back later.
              </p>
            </div>
          ) : (
            <div className="border-border bg-card divide-border divide-y overflow-hidden rounded-2xl border shadow-2xs">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="group hover:bg-muted/35 flex flex-col justify-between gap-4 p-5 transition-colors sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="space-y-1.5">
                    <h3 className="text-foreground group-hover:text-primary text-base font-semibold tracking-tight transition-colors sm:text-lg">
                      {service.name}
                    </h3>
                    <div className="text-muted-foreground flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="text-primary size-3.5" />
                        <span>{formatDuration(service.durationMin)}</span>
                      </span>
                      {service.bufferMin > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            +{service.bufferMin} min buffer
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <span className="text-foreground text-base font-semibold tabular-nums sm:text-lg">
                      {formatPrice(service.priceCents)}
                    </span>

                    <Link
                      href={`/b/${tenant.slug}/book?service=${service.id}`}
                      className={cn(
                        buttonVariants({ size: "default" }),
                        "h-10 gap-2 rounded-xl px-5 text-sm font-semibold shadow-xs transition-all active:scale-[0.98]"
                      )}
                    >
                      <span>Select time</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Simple 3-Step Booking Guide */}
        <section
          aria-label="Booking steps"
          className="border-border mt-12 border-t pt-10"
        >
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="space-y-1.5">
              <span className="text-primary font-mono text-xs font-semibold">
                STEP 01
              </span>
              <h3 className="text-foreground text-sm font-semibold">
                Pick a service &amp; time
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Live availability updates automatically in {tenant.timezone}, so
                every listed slot is open.
              </p>
            </div>
            <div className="space-y-1.5">
              <span className="text-primary font-mono text-xs font-semibold">
                STEP 02
              </span>
              <h3 className="text-foreground text-sm font-semibold">
                Enter your details
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Share your name and email address—no password or customer
                account required.
              </p>
            </div>
            <div className="space-y-1.5">
              <span className="text-primary font-mono text-xs font-semibold">
                STEP 03
              </span>
              <h3 className="text-foreground text-sm font-semibold">
                Receive confirmation
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Get an instant confirmation email with a private link to cancel
                up to 2 hours ahead.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-border border-t py-6 text-center text-xs text-muted-foreground">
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
