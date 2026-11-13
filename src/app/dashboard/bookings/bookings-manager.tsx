"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  User,
  Phone,
  Filter,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  DollarSign,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { updateBookingStatusAction } from "@/app/actions/bookings";
import { formatBookingDateTime } from "@/lib/booking-dates";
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

  // Tracks which booking ID is currently having its status updated
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  // Navigate with updated filter params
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
    const targetPage =
      newOverrides.page !== undefined ? newOverrides.page : 1;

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
    // Current date formatted as YYYY-MM-DD in tenant timezone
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
      navigateWithFilters({
        startDate: todayStr,
        endDate: "",
        page: 1,
      });
    } else if (preset === "past") {
      setStartDate("");
      setEndDate(todayStr);
      navigateWithFilters({
        startDate: "",
        endDate: todayStr,
        page: 1,
      });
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

  const startRecord =
    totalCount === 0 ? 0 : (currentPage - 1) * 20 + 1;
  const endRecord = Math.min(currentPage * 20, totalCount);

  return (
    <div className="space-y-6">
      {/* Page Title & Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Bookings</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage customer appointments, update statuses, and monitor attendance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/b/${tenantSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium border rounded-md px-3 py-1.5 transition-colors"
          >
            <span>Public Booking Page</span>
            <ExternalLink className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Global Action Error Alert */}
      {actionError && (
        <div className="bg-destructive/10 text-destructive flex items-center gap-3 rounded-lg border border-destructive/20 p-4 text-sm">
          <AlertCircle className="size-5 shrink-0" />
          <span className="flex-1">{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-destructive hover:underline text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <form onSubmit={handleFilterSubmit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
              {/* Quick Preset Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                <span className="text-muted-foreground mr-1 flex items-center gap-1">
                  <Filter className="size-3.5" />
                  <span>Preset:</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleQuickFilter("upcoming")}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    startDate && !endDate
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "bg-muted hover:bg-muted/80 text-foreground"
                  )}
                >
                  Upcoming
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFilter("today")}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    startDate && startDate === endDate
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "bg-muted hover:bg-muted/80 text-foreground"
                  )}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFilter("past")}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    !startDate && endDate
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "bg-muted hover:bg-muted/80 text-foreground"
                  )}
                >
                  Past
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFilter("all")}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    !startDate && !endDate && statusFilter === "ALL"
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "bg-muted hover:bg-muted/80 text-foreground"
                  )}
                >
                  All
                </button>
              </div>

              {isFiltered && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs transition-colors"
                >
                  <RotateCcw className="size-3" />
                  <span>Reset filters</span>
                </button>
              )}
            </div>

            {/* Custom Filter Controls */}
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-12 items-end">
              {/* Status Filter */}
              <div className="space-y-1 sm:col-span-1 md:col-span-2 lg:col-span-4">
                <Label htmlFor="filter-status" className="text-xs">
                  Booking Status
                </Label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="NO_SHOW">No-Show</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              {/* Start Date */}
              <div className="space-y-1 sm:col-span-1 md:col-span-1 lg:col-span-3">
                <Label htmlFor="filter-start-date" className="text-xs">
                  From Date
                </Label>
                <Input
                  id="filter-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>

              {/* End Date */}
              <div className="space-y-1 sm:col-span-1 md:col-span-1 lg:col-span-3">
                <Label htmlFor="filter-end-date" className="text-xs">
                  To Date
                </Label>
                <Input
                  id="filter-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>

              {/* Apply Button */}
              <div className="sm:col-span-1 md:col-span-2 lg:col-span-2 flex gap-2">
                <Button
                  type="submit"
                  size="sm"
                  className="h-9 w-full"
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
        </CardContent>
      </Card>

      {/* Bookings List Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
          <div>
            <CardTitle className="text-lg">Appointments</CardTitle>
            <CardDescription className="text-xs">
              {totalCount === 0
                ? "No bookings found"
                : `Showing ${startRecord}–${endRecord} of ${totalCount} bookings (${tenantTimezone})`}
            </CardDescription>
          </div>

          {isPending && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" />
              <span>Updating...</span>
            </div>
          )}
        </CardHeader>

        <CardContent className="p-0">
          {initialBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="bg-muted flex size-12 items-center justify-center rounded-full mb-3">
                <Calendar className="text-muted-foreground size-6" />
              </div>
              <h3 className="font-semibold text-base">No bookings found</h3>
              <p className="text-muted-foreground text-xs mt-1 max-w-sm">
                {isFiltered
                  ? "No appointments match the selected status or date filters. Try changing or clearing your filters."
                  : "You do not have any appointments yet. Share your booking link with customers to get started."}
              </p>
              {isFiltered ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                  className="mt-4 gap-1.5"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Clear Filters</span>
                </Button>
              ) : (
                <Link
                  href={`/b/${tenantSlug}`}
                  target="_blank"
                  className="mt-4 text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <span>View public booking page</span>
                  <ExternalLink className="size-3" />
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y">
              {initialBookings.map((b) => {
                const { dateStr, timeStr } = formatBookingDateTime(
                  new Date(b.startsAt),
                  new Date(b.endsAt),
                  tenantTimezone
                );
                const isItemUpdating = updatingId === b.id;

                return (
                  <div
                    key={b.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:bg-muted/30 transition-colors"
                  >
                    {/* Booking Details */}
                    <div className="space-y-2 flex-1 min-w-0">
                      {/* Date, Time & Status */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                          <Calendar className="text-primary size-4" />
                          <span>{dateStr}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3.5" />
                          <span>{timeStr}</span>
                        </div>
                        <StatusBadge status={b.status} />
                      </div>

                      {/* Customer & Service Info */}
                      <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                        <div className="flex items-center gap-2 text-foreground font-medium">
                          <User className="size-3.5 text-muted-foreground" />
                          <span>{b.customer.name}</span>
                          <span className="text-muted-foreground font-normal">
                            ({b.customer.email})
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-muted-foreground">
                          <DollarSign className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="font-medium text-foreground">
                            {b.service.name}
                          </span>
                          <span>•</span>
                          <span>{b.service.durationMin} min</span>
                          <span>•</span>
                          <span>${(b.service.priceCents / 100).toFixed(2)}</span>
                        </div>

                        {b.customer.phone && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="size-3.5" />
                            <span>{b.customer.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Controls for Staff & Owner */}
                    <div className="flex items-center flex-wrap gap-2 pt-2 md:pt-0 border-t md:border-0">
                      {b.status === "CONFIRMED" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isItemUpdating || isPending}
                            onClick={() =>
                              handleStatusChange(b.id, "COMPLETED")
                            }
                            className="h-8 gap-1 text-xs hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400"
                          >
                            {isItemUpdating ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                            )}
                            <span>Completed</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isItemUpdating || isPending}
                            onClick={() =>
                              handleStatusChange(b.id, "NO_SHOW")
                            }
                            className="h-8 gap-1 text-xs hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400"
                          >
                            {isItemUpdating ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <AlertTriangle className="size-3.5 text-amber-600 dark:text-amber-400" />
                            )}
                            <span>No-Show</span>
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isItemUpdating || isPending}
                            onClick={() =>
                              handleStatusChange(b.id, "CANCELLED")
                            }
                            className="h-8 gap-1 text-xs hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            {isItemUpdating ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <XCircle className="size-3.5 text-rose-600 dark:text-rose-400" />
                            )}
                            <span>Cancel</span>
                          </Button>
                        </>
                      )}

                      {/* If status is already COMPLETED, NO_SHOW, or CANCELLED, allow reopening to CONFIRMED */}
                      {b.status !== "CONFIRMED" && (
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isItemUpdating || isPending}
                            onClick={() =>
                              handleStatusChange(b.id, "CONFIRMED")
                            }
                            className="h-8 text-xs text-muted-foreground hover:text-foreground"
                          >
                            {isItemUpdating ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              "Reopen"
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>

        {/* Pagination Controls (20 per page) */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-4 py-3 sm:px-6">
            <div className="text-muted-foreground text-xs">
              Page <span className="font-semibold text-foreground">{currentPage}</span> of{" "}
              <span className="font-semibold text-foreground">{totalPages}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1 || isPending}
                onClick={() =>
                  navigateWithFilters({ page: currentPage - 1 })
                }
                className="h-8 gap-1 text-xs"
              >
                <ChevronLeft className="size-3.5" />
                <span>Previous</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages || isPending}
                onClick={() =>
                  navigateWithFilters({ page: currentPage + 1 })
                }
                className="h-8 gap-1 text-xs"
              >
                <span>Next</span>
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: BookingStatusValue }) {
  switch (status) {
    case "CONFIRMED":
      return (
        <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
          Confirmed
        </span>
      );
    case "COMPLETED":
      return (
        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          Completed
        </span>
      );
    case "NO_SHOW":
      return (
        <span className="inline-flex items-center rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
          No-Show
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
          Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {status}
        </span>
      );
  }
}
