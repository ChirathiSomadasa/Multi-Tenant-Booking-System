import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  Layers,
  ArrowRight,
  ExternalLink,
  Clock,
  ChevronRight,
} from "lucide-react";
import { requireTenantMember } from "@/lib/tenant";
import { getDashboardSummary } from "@/lib/bookings";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const instant = false;

export default async function DashboardPage() {
  const { tenantId, tenant } = await requireTenantMember();
  const summary = await getDashboardSummary(tenantId);

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
            Workspace Overview
          </p>
          <h1 className="text-foreground mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {tenant.name}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Operating in{" "}
            <span className="text-foreground font-medium">
              {tenant.timezone}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/b/${tenant.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 gap-1.5 rounded-xl"
            )}
          >
            <span>Public Booking Page</span>
            <ExternalLink className="size-3.5" />
          </Link>
          <Link
            href="/dashboard/bookings"
            className={cn(
              buttonVariants({ size: "sm" }),
              "h-9 gap-1.5 rounded-xl font-semibold"
            )}
          >
            <span>Manage Bookings</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Unified Horizontal KPI Strip */}
      <section aria-label="Workspace metrics">
        <div className="border-border bg-card divide-border grid grid-cols-1 divide-y overflow-hidden rounded-2xl border shadow-2xs sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <Link
            href="/dashboard/bookings"
            className="group hover:bg-muted/35 flex flex-col justify-between p-6 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs font-medium">
                Today&apos;s Bookings
              </span>
              <Calendar className="text-primary size-4" />
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-foreground text-3xl font-semibold tracking-tight tabular-nums">
                {summary.todayBookingsCount}
              </span>
              <span className="text-primary inline-flex items-center gap-1 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100">
                View <ArrowRight className="size-3" />
              </span>
            </div>
          </Link>

          <Link
            href="/dashboard/bookings"
            className="group hover:bg-muted/35 flex flex-col justify-between p-6 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs font-medium">
                Next 7 Days
              </span>
              <Clock className="text-primary size-4" />
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-foreground text-3xl font-semibold tracking-tight tabular-nums">
                {summary.next7DaysBookingsCount}
              </span>
              <span className="text-primary inline-flex items-center gap-1 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100">
                Schedule <ArrowRight className="size-3" />
              </span>
            </div>
          </Link>

          <Link
            href="/dashboard/services"
            className="group hover:bg-muted/35 flex flex-col justify-between p-6 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-xs font-medium">
                Active Services
              </span>
              <Layers className="text-primary size-4" />
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-foreground text-3xl font-semibold tracking-tight tabular-nums">
                {summary.totalServicesCount}
              </span>
              <span className="text-primary inline-flex items-center gap-1 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100">
                Manage <ArrowRight className="size-3" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Workspace Directory */}
      <section aria-labelledby="workspace-actions-heading" className="space-y-3">
        <h2
          id="workspace-actions-heading"
          className="text-foreground text-base font-semibold tracking-tight"
        >
          Workspace Management
        </h2>

        <div className="border-border bg-card divide-border divide-y overflow-hidden rounded-2xl border shadow-2xs">
          <Link
            href="/dashboard/bookings"
            className="group hover:bg-muted/35 flex items-center justify-between gap-4 p-5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="bg-accent text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Calendar className="size-5" />
              </div>
              <div>
                <h3 className="text-foreground text-sm font-semibold">
                  Bookings &amp; Attendance
                </h3>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  Filter upcoming appointments, mark completed or no-show, and
                  manage cancellations.
                </p>
              </div>
            </div>
            <ChevronRight className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/dashboard/services"
            className="group hover:bg-muted/35 flex items-center justify-between gap-4 p-5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="bg-accent text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Layers className="size-5" />
              </div>
              <div>
                <h3 className="text-foreground text-sm font-semibold">
                  Services Catalog
                </h3>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  Add or update appointment offerings, durations, cleanup
                  buffers, and pricing.
                </p>
              </div>
            </div>
            <ChevronRight className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/dashboard/settings"
            className="group hover:bg-muted/35 flex items-center justify-between gap-4 p-5 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="bg-accent text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                <Clock className="size-5" />
              </div>
              <div>
                <h3 className="text-foreground text-sm font-semibold">
                  Availability &amp; Workspace Settings
                </h3>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  Configure weekly working hours, update your business name, or
                  adjust your timezone.
                </p>
              </div>
            </div>
            <ChevronRight className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
