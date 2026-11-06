"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  Calendar as CalendarIcon,
  ArrowLeft,
  ArrowRight,
  Globe,
  Check,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatPrice, formatSlotDisplay, type DayOption } from "@/lib/booking-dates";
import { cn } from "@/lib/utils";

interface BookingClientProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    timezone: string;
  };
  service: {
    id: string;
    name: string;
    durationMin: number;
    priceCents: number;
  };
  days: DayOption[];
  selectedDate: string;
  slotIsoStrings: string[];
}

export function BookingClient({
  tenant,
  service,
  days,
  selectedDate,
  slotIsoStrings,
}: BookingClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  // Track selected slot per date without needing setState in useEffect
  const [selectedSlotsByDate, setSelectedSlotsByDate] = React.useState<
    Record<string, string | null>
  >({});

  const selectedSlotIso = selectedSlotsByDate[selectedDate] || null;

  // Convert slot strings to Dates
  const slots = React.useMemo(
    () => slotIsoStrings.map((iso) => new Date(iso)),
    [slotIsoStrings]
  );

  function handleDateClick(dateStr: string) {
    if (dateStr === selectedDate) return;
    startTransition(() => {
      router.push(`/b/${tenant.slug}/book?service=${service.id}&date=${dateStr}`);
    });
  }

  function handleSelectSlot(iso: string) {
    setSelectedSlotsByDate((prev) => ({
      ...prev,
      [selectedDate]: iso,
    }));
  }

  // Selected day object
  const currentDay = days.find((d) => d.dateStr === selectedDate) || days[0];

  // Formatted date string for header
  const formattedDayTitle = `${currentDay.dayName}, ${currentDay.monthName} ${currentDay.dayNumber}`;

  return (
    <div className="space-y-8">
      {/* Back button */}
      <div>
        <Link
          href={`/b/${tenant.slug}`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to all services</span>
        </Link>
      </div>

      {/* Selected Service Card */}
      <Card className="border-border/60 bg-muted/20">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Selected Service
              </span>
            </div>
            <h2 className="text-xl font-bold mt-0.5">{service.name}</h2>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
              <span className="flex items-center gap-1">
                <Clock className="size-3.5 text-primary" />
                {service.durationMin} min
              </span>
              <span>·</span>
              <span className="font-semibold text-foreground">
                {formatPrice(service.priceCents)}
              </span>
            </div>
          </div>

          <Link
            href={`/b/${tenant.slug}`}
            className="text-xs text-primary font-medium hover:underline self-start sm:self-auto"
          >
            Change service
          </Link>
        </CardContent>
      </Card>

      {/* ------------------------------------------------------------- */}
      {/* 1. DATE SELECTOR (Next 30 Days) */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarIcon className="size-4 text-primary" />
            <h3 className="font-bold text-sm sm:text-base">1. Select a Date</h3>
          </div>
          <span className="text-xs text-muted-foreground">Next 30 days</span>
        </div>

        {/* Scrollable date strip */}
        <div className="relative">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none focus-visible:outline-none">
            {days.map((day) => {
              const isSelected = day.dateStr === selectedDate;

              return (
                <button
                  key={day.dateStr}
                  type="button"
                  onClick={() => handleDateClick(day.dateStr)}
                  className={cn(
                    "flex flex-col items-center justify-center min-w-[4.25rem] rounded-xl border py-2.5 px-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-sm scale-[1.02]"
                      : "border-border/60 bg-card hover:border-primary/40 hover:bg-muted/40 text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "text-[11px] font-medium uppercase tracking-wider",
                      isSelected ? "text-primary-foreground/90" : "text-muted-foreground"
                    )}
                  >
                    {day.dayName}
                  </span>
                  <span className="text-lg font-extrabold my-0.5">{day.dayNumber}</span>
                  <span
                    className={cn(
                      "text-[10px] font-semibold",
                      isSelected ? "text-primary-foreground/90" : "text-muted-foreground/80"
                    )}
                  >
                    {day.monthName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. TIME SLOTS SELECTOR */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-primary" />
            <h3 className="font-bold text-sm sm:text-base">
              2. Select a Time on {formattedDayTitle}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Globe className="size-3.5 text-primary" />
            <span>Times shown in {tenant.timezone}</span>
          </div>
        </div>

        {/* Loading state indicator */}
        {isPending ? (
          <div className="py-12 text-center text-sm text-muted-foreground animate-pulse">
            Loading available times...
          </div>
        ) : slots.length === 0 ? (
          /* Empty state */
          <Card className="border-border/60 p-8 text-center bg-muted/10">
            <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground mb-3">
              <AlertCircle className="size-5" />
            </div>
            <h4 className="font-semibold text-sm">No times available</h4>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
              There are no open slots on {formattedDayTitle}. Please pick another day from the calendar above.
            </p>
          </Card>
        ) : (
          /* Available Slots Chips Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {slots.map((slot) => {
              const iso = slot.toISOString();
              const isSelected = selectedSlotIso === iso;
              const formattedTime = formatSlotDisplay(slot, tenant.timezone);

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => handleSelectSlot(iso)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl border text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary ring-offset-2 scale-[1.02]"
                      : "border-border/70 bg-card hover:border-primary/50 hover:bg-muted/40 text-foreground"
                  )}
                >
                  {isSelected && <Check className="size-3.5 stroke-[3]" />}
                  <span>{formattedTime}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. SELECTED SLOT SUMMARY & NEXT STEP */}
      {/* ------------------------------------------------------------- */}
      {selectedSlotIso && (
        <Card className="border-primary/40 bg-primary/5 p-5 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" />
                <span>Ready to Book</span>
              </div>
              <p className="font-bold text-base text-foreground">
                {service.name} on {formattedDayTitle} at{" "}
                {formatSlotDisplay(new Date(selectedSlotIso), tenant.timezone)}
              </p>
              <p className="text-xs text-muted-foreground">
                Duration: {service.durationMin} min · Total: {formatPrice(service.priceCents)}
              </p>
            </div>

            <Button
              type="button"
              size="lg"
              className="gap-2 font-bold rounded-xl shadow-md w-full sm:w-auto"
              onClick={() => {
                alert(
                  `Slot selected: ${formattedDayTitle} at ${formatSlotDisplay(
                    new Date(selectedSlotIso),
                    tenant.timezone
                  )}. Customer details form is implemented in Task T6.`
                );
              }}
            >
              <span>Continue to Details</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
