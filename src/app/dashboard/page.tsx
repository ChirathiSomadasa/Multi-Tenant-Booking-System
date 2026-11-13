import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  CalendarDays,
  Layers,
  ArrowRight,
  ExternalLink,
  Clock,
} from "lucide-react";
import { requireTenantMember } from "@/lib/tenant";
import { getDashboardSummary } from "@/lib/bookings";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const instant = false;

export default async function DashboardPage() {
  const { tenantId, tenant } = await requireTenantMember();
  const summary = await getDashboardSummary(tenantId);

  return (
    <div className="space-y-8">
      {/* Workspace Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Welcome back to <span className="font-semibold text-foreground">{tenant.name}</span>. Here is your appointment summary.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/b/${tenant.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5"
            )}
          >
            <span>Public Booking Page</span>
            <ExternalLink className="size-3.5" />
          </Link>
          <Link
            href="/dashboard/bookings"
            className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
          >
            <span>Manage Bookings</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Today's Bookings */}
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Today&apos;s Bookings
            </CardTitle>
            <div className="bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg">
              <Calendar className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold tracking-tight">
              {summary.todayBookingsCount}
            </div>
            <p className="text-muted-foreground text-xs">
              Appointments scheduled for today in {tenant.timezone}
            </p>
            <div className="pt-2 border-t">
              <Link
                href="/dashboard/bookings"
                className="text-primary hover:underline inline-flex items-center gap-1 text-xs font-medium"
              >
                <span>View all bookings</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Next 7 Days */}
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Next 7 Days
            </CardTitle>
            <div className="bg-blue-500/10 text-blue-600 dark:text-blue-400 flex size-8 items-center justify-center rounded-lg">
              <CalendarDays className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold tracking-tight">
              {summary.next7DaysBookingsCount}
            </div>
            <p className="text-muted-foreground text-xs">
              Upcoming appointments over the coming week
            </p>
            <div className="pt-2 border-t">
              <Link
                href="/dashboard/bookings"
                className="text-primary hover:underline inline-flex items-center gap-1 text-xs font-medium"
              >
                <span>Check schedule</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Total Services */}
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Services
            </CardTitle>
            <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex size-8 items-center justify-center rounded-lg">
              <Layers className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-3xl font-bold tracking-tight">
              {summary.totalServicesCount}
            </div>
            <p className="text-muted-foreground text-xs">
              Active bookable services offered to customers
            </p>
            <div className="pt-2 border-t">
              <Link
                href="/dashboard/services"
                className="text-primary hover:underline inline-flex items-center gap-1 text-xs font-medium"
              >
                <span>Manage services</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Navigation */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/bookings"
          className="group border rounded-xl p-5 hover:border-primary/60 hover:bg-muted/40 transition-all flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl mb-3">
              <Calendar className="size-5" />
            </div>
            <ArrowRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Bookings Management</h3>
            <p className="text-muted-foreground text-xs mt-1">
              Review upcoming appointments, update status, and manage no-shows or cancellations.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/services"
          className="group border rounded-xl p-5 hover:border-primary/60 hover:bg-muted/40 transition-all flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex size-10 items-center justify-center rounded-xl mb-3">
              <Layers className="size-5" />
            </div>
            <ArrowRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Services Catalog</h3>
            <p className="text-muted-foreground text-xs mt-1">
              Configure durations, pricing, and buffers for your appointment services.
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/settings"
          className="group border rounded-xl p-5 hover:border-primary/60 hover:bg-muted/40 transition-all flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex size-10 items-center justify-center rounded-xl mb-3">
              <Clock className="size-5" />
            </div>
            <ArrowRight className="size-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
          </div>
          <div>
            <h3 className="font-semibold text-base">Availability & Settings</h3>
            <p className="text-muted-foreground text-xs mt-1">
              Set business hours, adjust timezone, and configure workspace details.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
