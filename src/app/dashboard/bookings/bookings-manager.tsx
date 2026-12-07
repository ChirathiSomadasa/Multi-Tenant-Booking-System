"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Phone,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateBookingStatusAction } from "@/app/actions/bookings";
import { formatBookingDateTime, formatDuration } from "@/lib/booking-dates";
import { cn } from "@/lib/utils";

export type BookingStatusValue =
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

export interface BookingDisplayItem {
  id: string;
  startsAt: Date | string;
  endsAt: Date | string;
  status: BookingStatusValue;
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  service: {
    id: string;
    name: string;
    durationMin: number;
    priceCents: number;
  };
  membership?: {
    id: string;
    user?: {
      id: string;
      name: string | null;
      email: string;
    } | null;
  } | null;
}

interface BookingsManagerProps {
  initialBookings: BookingDisplayItem[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  tenantTimezone: string;
  tenantSlug: string;
  isOwner: boolean;
  currentFilters: {
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
  };
}

export function BookingsManager({
  initialBookings,
  totalCount,
  currentPage,
  totalPages,
  tenantTimezone,
  tenantSlug,
  currentFilters,
}: BookingsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const [statusFilter, setStatusFilter] = React.useState(
    currentFilters.status || "ALL"
  );
  const [startDate, setStartDate] = React.useState(
    currentFilters.startDate || ""
  );
  const [endDate, setEndDate] = React.useState(currentFilters.endDate || "");

  const [updatingId, setUpdatingId] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  function navigateWithFilters(newOverrides: {
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
  }) {
    setActionError(null);
    const targetStatus =
      newOverrides.status !== undefined ? newOverrides.status : statusFilter;
    const targetStart =
      newOverrides.startDate !== undefined
        ? newOverrides.startDate
        : startDate;
    const targetEnd =
      newOverrides.endDate !== undefined ? newOverrides.endDate : endDate;
    const targetPage = newOverrides.page !== undefined ? newOverrides.page : 1;

    const params = new URLSearchParams();
    if (targetStatus && targetStatus !== "ALL") {
      params.set("status", targetStatus);
    }
    if (targetStart) {
      params.set("startDate", targetStart);
    }
    if (targetEnd) {
      params.set("endDate", targetEnd);
    }
    if (targetPage > 1) {
      params.set("page", String(targetPage));
    }

    startTransition(() => {
      const queryStr = params.toString();
      router.push(`/dashboard/bookings${queryStr ? `?${queryStr}` : ""}`);
    });
  }

  function handleFilterSubmit(e: React.FormEvent) {
    e.preventDefault();
    navigateWithFilters({ page: 1 });
  }

  function handleQuickFilter(preset: "all" | "upcoming" | "past" | "today") {
    let todayStr = "";
    try {
      todayStr = new Intl.DateTimeFormat("en-CA", {
        timeZone: tenantTimezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
    } catch {
      todayStr = new Date().toISOString().slice(0, 10);
    }

    if (preset === "all") {
      setStatusFilter("ALL");
      setStartDate("");
      setEndDate("");
      navigateWithFilters({
        status: "ALL",
        startDate: "",
        endDate: "",
        page: 1,
      });
    } else if (preset === "upcoming") {
      setStartDate(todayStr);
      setEndDate("");
      navigateWithFilters({ startDate: todayStr, endDate: "", page: 1 });
    } else if (preset === "past") {
      setStartDate("");
      setEndDate(todayStr);
      navigateWithFilters({ startDate: "", endDate: todayStr, page: 1 });
    } else if (preset === "today") {
      setStartDate(todayStr);
      setEndDate(todayStr);
      navigateWithFilters({
        startDate: todayStr,
        endDate: todayStr,
        page: 1,
      });
    }
  }

  function handleResetFilters() {
    setStatusFilter("ALL");
    setStartDate("");
    setEndDate("");
    navigateWithFilters({
      status: "ALL",
      startDate: "",
      endDate: "",
      page: 1,
    });
  }

  async function handleStatusChange(
    bookingId: string,
    newStatus: BookingStatusValue
  ) {
    setActionError(null);
    setUpdatingId(bookingId);

    try {
      const res = await updateBookingStatusAction({
        bookingId,
        status: newStatus,
      });

      if (!res.success) {
        setActionError(res.error || "Failed to update booking status.");
      } else {
        startTransition(() => {
          router.refresh();
        });
      }
    } catch {
      setActionError("An unexpected error occurred while updating status.");
    } finally {
      setUpdatingId(null);
    }
  }

  const isFiltered =
    statusFilter !== "ALL" || Boolean(startDate) || Boolean(endDate);

  const startRecord = totalCount === 0 ? 0 : (currentPage - 1) * 20 + 1;
  const endRecord = Math.min(currentPage * 20, totalCount);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
            Bookings
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Review appointments, filter by date or status, and update
            attendance.
          </p>
        </div>

        <Link
          href={`/b/${tenantSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 w-fit gap-1.5 rounded-xl"
          )}
        >
          <span>Public Booking Page</span>
          <ExternalLink className="size-3.5" />
        </Link>
      </div>

      {/* Action Error Alert */}
      {actionError && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-3 rounded-xl border p-4 text-sm"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span className="flex-1">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-xs font-medium hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="border-border bg-card space-y-4 rounded-2xl border p-4 shadow-2xs sm:p-5"
      >
        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-b pb-3.5">
          {/* Segmented Preset Tabs */}
          <div className="bg-muted inline-flex flex-wrap items-center gap-1 rounded-xl p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => handleQuickFilter("upcoming")}
              className={cn(
                "rounded-lg px-3 py-1.5 transition-colors",
                startDate && !endDate
                  ? "bg-card text-foreground font-semibold shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Upcoming
            </button>
            <button
              type="button"
              onClick={() => handleQuickFilter("today")}
              className={cn(
                "rounded-lg px-3 py-1.5 transition-colors",
                startDate && startDate === endDate
                  ? "bg-card text-foreground font-semibold shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => handleQuickFilter("past")}
              className={cn(
                "rounded-lg px-3 py-1.5 transition-colors",
                !startDate && endDate
                  ? "bg-card text-foreground font-semibold shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Past
            </button>
            <button
              type="button"
              onClick={() => handleQuickFilter("all")}
              className={cn(
                "rounded-lg px-3 py-1.5 transition-colors",
                !startDate && !endDate && statusFilter === "ALL"
                  ? "bg-card text-foreground font-semibold shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              All
            </button>
          </div>

          {isFiltered && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
            >
              <RotateCcw className="size-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {/* Filter Inputs */}
        <div className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-4">
            <Label htmlFor="filter-status" className="text-xs font-medium">
              Status
            </Label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border-input bg-background focus-visible:ring-ring flex h-9 w-full rounded-xl border px-3 py-1 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="NO_SHOW">No-Show</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="space-y-1.5 lg:col-span-3">
            <Label htmlFor="filter-start-date" className="text-xs font-medium">
              From Date
            </Label>
            <Input
              id="filter-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-9 rounded-xl text-sm"
            />
          </div>

          <div className="space-y-1.5 lg:col-span-3">
            <Label htmlFor="filter-end-date" className="text-xs font-medium">
              To Date
            </Label>
            <Input
              id="filter-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-9 rounded-xl text-sm"
            />
          </div>

          <div className="lg:col-span-2">
            <Button
              type="submit"
              size="sm"
              className="h-9 w-full rounded-xl font-semibold"
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Apply"
              )}
            </Button>
          </div>
        </div>
      </form>

      {/* Appointments Table Container */}
      <div className="border-border bg-card overflow-hidden rounded-2xl border shadow-2xs">
        <div className="border-border flex items-center justify-between border-b px-5 py-3.5">
          <div className="text-muted-foreground text-xs font-medium">
            {totalCount === 0
              ? "No bookings found"
              : `Showing ${startRecord}–${endRecord} of ${totalCount} bookings (${tenantTimezone})`}
          </div>
          {isPending && (
            <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <Loader2 className="size-3.5 animate-spin" />
              <span>Updating...</span>
            </div>
          )}
        </div>

        {initialBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="bg-muted text-muted-foreground mb-3 flex size-11 items-center justify-center rounded-xl">
              <Calendar className="size-5" />
            </div>
            <h2 className="text-base font-semibold">No bookings found</h2>
            <p className="text-muted-foreground mt-1 max-w-sm text-xs leading-relaxed">
              {isFiltered
                ? "No appointments match the selected status or date filters. Try adjusting or resetting your filters."
                : "You do not have any appointments yet. Share your public booking page with customers to get started."}
            </p>
            {isFiltered ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="mt-4 gap-1.5 rounded-xl"
              >
                <RotateCcw className="size-3.5" />
                <span>Clear Filters</span>
              </Button>
            ) : (
              <Link
                href={`/b/${tenantSlug}`}
                target="_blank"
                className="text-primary mt-4 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              >
                <span>Open public booking page</span>
                <ExternalLink className="size-3" />
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-border bg-muted/35 text-muted-foreground border-b text-xs font-medium">
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Service</th>
                    <th className="px-5 py-3">Date &amp; Time</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {initialBookings.map((b) => {
                    const { dateStr, timeStr } = formatBookingDateTime(
                      new Date(b.startsAt),
                      new Date(b.endsAt),
                      tenantTimezone
                    );
                    const isItemUpdating = updatingId === b.id;

                    return (
                      <tr
                        key={b.id}
                        className="hover:bg-muted/25 transition-colors"
                      >
                        <td className="px-5 py-4 align-top">
                          <div className="text-foreground font-medium">
                            {b.customer.name}
                          </div>
                          <div className="text-muted-foreground text-xs">
                            {b.customer.email}
                          </div>
                          {b.customer.phone && (
                            <div className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
                              <Phone className="size-3" />
                              <span>{b.customer.phone}</span>
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4 align-top">
                          <div className="text-foreground font-medium">
                            {b.service.name}
                          </div>
                          <div className="text-muted-foreground text-xs tabular-nums">
                            {formatDuration(b.service.durationMin)} · Rs.{" "}
                            {(b.service.priceCents / 100).toFixed(2)}
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <div className="text-foreground font-medium">
                            {dateStr}
                          </div>
                          <div className="text-muted-foreground text-xs tabular-nums">
                            {timeStr}
                          </div>
                        </td>

                        <td className="px-5 py-4 align-top">
                          <StatusBadge status={b.status} />
                        </td>

                        <td className="px-5 py-4 text-right align-top">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {b.status === "CONFIRMED" ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isItemUpdating || isPending}
                                  onClick={() =>
                                    handleStatusChange(b.id, "COMPLETED")
                                  }
                                  className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                                >
                                  {isItemUpdating ? (
                                    <Loader2 className="size-3 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="text-primary size-3.5" />
                                  )}
                                  <span>Complete</span>
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isItemUpdating || isPending}
                                  onClick={() =>
                                    handleStatusChange(b.id, "NO_SHOW")
                                  }
                                  className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                                >
                                  <AlertTriangle className="size-3.5 text-amber-600" />
                                  <span>No-Show</span>
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={isItemUpdating || isPending}
                                  onClick={() =>
                                    handleStatusChange(b.id, "CANCELLED")
                                  }
                                  className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 gap-1 rounded-lg px-2.5 text-xs"
                                >
                                  <XCircle className="size-3.5" />
                                  <span>Cancel</span>
                                </Button>
                              </>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={isItemUpdating || isPending}
                                onClick={() =>
                                  handleStatusChange(b.id, "CONFIRMED")
                                }
                                className="text-muted-foreground hover:text-foreground h-8 rounded-lg px-2.5 text-xs"
                              >
                                {isItemUpdating ? (
                                  <Loader2 className="size-3 animate-spin" />
                                ) : (
                                  "Reopen"
                                )}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked List */}
            <div className="divide-border divide-y md:hidden">
              {initialBookings.map((b) => {
                const { dateStr, timeStr } = formatBookingDateTime(
                  new Date(b.startsAt),
                  new Date(b.endsAt),
                  tenantTimezone
                );
                const isItemUpdating = updatingId === b.id;

                return (
                  <div key={b.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-foreground text-sm font-semibold">
                          {b.customer.name}
                        </div>
                        <div className="text-muted-foreground text-xs">
                          {b.customer.email}
                        </div>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>

                    <div className="text-muted-foreground space-y-1 text-xs">
                      <div className="text-foreground flex items-center gap-1.5 font-medium">
                        <Calendar className="text-primary size-3.5" />
                        <span>{dateStr}</span>
                        <span>·</span>
                        <span className="tabular-nums">{timeStr}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        <span>
                          {b.service.name} ({formatDuration(b.service.durationMin)}{" "}
                          · Rs. {(b.service.priceCents / 100).toFixed(2)})
                        </span>
                      </div>
                      {b.customer.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="size-3.5" />
                          <span>{b.customer.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {b.status === "CONFIRMED" ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isItemUpdating || isPending}
                            onClick={() =>
                              handleStatusChange(b.id, "COMPLETED")
                            }
                            className="h-8 gap-1 rounded-lg text-xs"
                          >
                            <CheckCircle2 className="text-primary size-3.5" />
                            <span>Complete</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isItemUpdating || isPending}
                            onClick={() => handleStatusChange(b.id, "NO_SHOW")}
                            className="h-8 gap-1 rounded-lg text-xs"
                          >
                            <AlertTriangle className="size-3.5 text-amber-600" />
                            <span>No-Show</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isItemUpdating || isPending}
                            onClick={() =>
                              handleStatusChange(b.id, "CANCELLED")
                            }
                            className="text-destructive hover:bg-destructive/10 h-8 gap-1 rounded-lg text-xs"
                          >
                            <XCircle className="size-3.5" />
                            <span>Cancel</span>
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isItemUpdating || isPending}
                          onClick={() => handleStatusChange(b.id, "CONFIRMED")}
                          className="text-muted-foreground h-8 rounded-lg text-xs"
                        >
                          Reopen
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="border-border flex items-center justify-between border-t px-5 py-3">
            <div className="text-muted-foreground text-xs">
              Page{" "}
              <span className="text-foreground font-semibold">
                {currentPage}
              </span>{" "}
              of{" "}
              <span className="text-foreground font-semibold">
                {totalPages}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1 || isPending}
                onClick={() => navigateWithFilters({ page: currentPage - 1 })}
                className="h-8 gap-1 rounded-lg text-xs"
              >
                <ChevronLeft className="size-3.5" />
                <span>Previous</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages || isPending}
                onClick={() => navigateWithFilters({ page: currentPage + 1 })}
                className="h-8 gap-1 rounded-lg text-xs"
              >
                <span>Next</span>
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: BookingStatusValue }) {
  switch (status) {
    case "CONFIRMED":
      return (
        <span className="bg-accent text-accent-foreground inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold">
          Confirmed
        </span>
      );
    case "COMPLETED":
      return (
        <span className="bg-muted text-foreground inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold">
          Completed
        </span>
      );
    case "NO_SHOW":
      return (
        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
          No-Show
        </span>
      );
    case "CANCELLED":
      return (
        <span className="bg-destructive/10 text-destructive inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold">
          Cancelled
        </span>
      );
    default:
      return (
        <span className="bg-muted text-muted-foreground inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium">
          {status}
        </span>
      );
  }
}
