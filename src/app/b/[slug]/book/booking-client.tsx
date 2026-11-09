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
  Loader2,
  User,
  Mail,
  Phone,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBookingAction } from "@/app/actions/booking";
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

  // Step state: "select" for slot picking, "details" for customer info
  const [step, setStep] = React.useState<"select" | "details">("select");

  // Track selected slot per date without needing setState in useEffect
  const [selectedSlotsByDate, setSelectedSlotsByDate] = React.useState<
    Record<string, string | null>
  >({});

  const selectedSlotIso = selectedSlotsByDate[selectedDate] || null;

  // Customer form inputs
  const [customerName, setCustomerName] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");

  // Submission state
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [slotTakenError, setSlotTakenError] = React.useState(false);
  const [generalError, setGeneralError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<{
    name?: string;
    email?: string;
    phone?: string;
  }>({});

  // Convert slot strings to Dates
  const slots = React.useMemo(
    () => slotIsoStrings.map((iso) => new Date(iso)),
    [slotIsoStrings]
  );

  function handleDateClick(dateStr: string) {
    if (dateStr === selectedDate) return;
    setSlotTakenError(false);
    setGeneralError(null);
    startTransition(() => {
      router.push(`/b/${tenant.slug}/book?service=${service.id}&date=${dateStr}`);
    });
  }

  function handleSelectSlot(iso: string) {
    setSlotTakenError(false);
    setGeneralError(null);
    setSelectedSlotsByDate((prev) => ({
      ...prev,
      [selectedDate]: iso,
    }));
  }

  // Selected day object
  const currentDay = days.find((d) => d.dateStr === selectedDate) || days[0];

  // Formatted date string for header
  const formattedDayTitle = `${currentDay.dayName}, ${currentDay.monthName} ${currentDay.dayNumber}`;

  async function handleBookingSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedSlotIso) return;

    // Reset previous errors
    setSlotTakenError(false);
    setGeneralError(null);
    setFieldErrors({});

    // Basic client validation
    const errors: { name?: string; email?: string } = {};
    if (!customerName.trim() || customerName.trim().length < 2) {
      errors.name = "Please enter your name (at least 2 characters).";
    }
    if (!customerEmail.trim() || !customerEmail.includes("@")) {
      errors.email = "Please enter a valid email address.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await createBookingAction({
        tenantSlug: tenant.slug,
        serviceId: service.id,
        startsAtISO: selectedSlotIso,
        name: customerName,
        email: customerEmail,
        phone: customerPhone || undefined,
      });

      if (res.success && res.redirectUrl) {
        router.push(res.redirectUrl);
        return;
      }

      if (res.reason === "SLOT_TAKEN") {
        setSlotTakenError(true);
        return;
      }

      if (res.errors) {
        setFieldErrors({
          name: res.errors.name?.[0],
          email: res.errors.email?.[0],
          phone: res.errors.phone?.[0],
        });
      }

      if (res.message) {
        setGeneralError(res.message);
      }
    } catch {
      setGeneralError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // --------------------------------------------------------------------------
  // STEP 2: CUSTOMER DETAILS FORM
  // --------------------------------------------------------------------------
  if (step === "details" && selectedSlotIso) {
    return (
      <div className="space-y-6 max-w-xl mx-auto animate-in fade-in duration-200">
        {/* Back to Slot Picking button */}
        <div>
          <button
            type="button"
            onClick={() => setStep("select")}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Change time or date</span>
          </button>
        </div>

        {/* Selected Slot Summary Card */}
        <Card className="border-border/60 bg-muted/20">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                  Selected Time
                </span>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">{tenant.name}</span>
              </div>
              <h3 className="font-bold text-base text-foreground">
                {service.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {formattedDayTitle} at{" "}
                <span className="font-semibold text-foreground">
                  {formatSlotDisplay(new Date(selectedSlotIso), tenant.timezone)}
                </span>{" "}
                ({tenant.timezone}) · {service.durationMin} min
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <span className="font-extrabold text-base text-primary">
                {formatPrice(service.priceCents)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* SLOT TAKEN ALERT (Requirement: show "That time was just booked" with link back to slots) */}
        {slotTakenError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-destructive space-y-3 animate-in shake duration-300"
          >
            <div className="flex items-center gap-2.5 font-bold text-sm">
              <AlertCircle className="size-5 shrink-0" />
              <span>That time was just booked</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Another customer just reserved this exact appointment time. Please pick another available time slot from the calendar.
            </p>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2 text-xs font-bold rounded-lg border-destructive/30 hover:bg-destructive/10"
                onClick={() => {
                  setStep("select");
                  handleSelectSlot("");
                  router.refresh();
                }}
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to available slots</span>
              </Button>
            </div>
          </div>
        )}

        {/* General Error Banner */}
        {generalError && !slotTakenError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive flex items-center gap-2"
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{generalError}</span>
          </div>
        )}

        {/* Customer Details Form */}
        <Card className="border-border/70 shadow-md">
          <CardContent className="p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-foreground">Your Contact Information</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                We will send your booking confirmation and details to this email.
              </p>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="customer-name" className="text-xs font-semibold">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <User className="size-4 absolute left-3 top-2.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="customer-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Jane Doe"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    className={cn(
                      "pl-9",
                      fieldErrors.name && "border-destructive focus-visible:ring-destructive/30"
                    )}
                    disabled={isSubmitting}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="text-xs text-destructive font-medium">{fieldErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="customer-email" className="text-xs font-semibold">
                  Email Address <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Mail className="size-4 absolute left-3 top-2.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="customer-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="jane@example.com"
                    value={customerEmail}
                    onChange={(e) => {
                      setCustomerEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    className={cn(
                      "pl-9",
                      fieldErrors.email && "border-destructive focus-visible:ring-destructive/30"
                    )}
                    disabled={isSubmitting}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-xs text-destructive font-medium">{fieldErrors.email}</p>
                )}
              </div>

              {/* Phone (Optional) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="customer-phone" className="text-xs font-semibold">
                    Phone Number
                  </Label>
                  <span className="text-[11px] text-muted-foreground">Optional</span>
                </div>
                <div className="relative">
                  <Phone className="size-4 absolute left-3 top-2.5 text-muted-foreground pointer-events-none" />
                  <Input
                    id="customer-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+1 (555) 000-0000"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    className={cn(
                      "pl-9",
                      fieldErrors.phone && "border-destructive focus-visible:ring-destructive/30"
                    )}
                    disabled={isSubmitting}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="text-xs text-destructive font-medium">{fieldErrors.phone}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting || slotTakenError}
                  className="w-full font-bold rounded-xl shadow-md gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Confirming Appointment...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm Booking</span>
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
                <p className="text-center text-[11px] text-muted-foreground mt-2.5">
                  Free to book · No payment required now
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // STEP 1: DATE & SLOT SELECTION
  // --------------------------------------------------------------------------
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
                Booking Service
              </span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">{tenant.name}</span>
            </div>
            <h2 className="font-extrabold text-xl tracking-tight text-foreground mt-0.5">
              {service.name}
            </h2>
            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1.5">
              <span className="flex items-center gap-1">
                <Clock className="size-3.5 text-primary" />
                {service.durationMin} minutes
              </span>
              <span>·</span>
              <span className="font-semibold text-foreground">
                {formatPrice(service.priceCents)}
              </span>
            </div>
          </div>

          <div className="sm:text-right">
            <Link
              href={`/b/${tenant.slug}`}
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Change Service</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* ------------------------------------------------------------- */}
      {/* 1. DATE PICKER (Next 30 Days Horizontal Carousel) */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarIcon className="size-4 text-primary" />
            <h3 className="font-bold text-sm text-foreground">1. Select a Date</h3>
          </div>
          <span className="text-xs text-muted-foreground">Next 30 days</span>
        </div>

        {/* Date chips carousel container */}
        <div className="flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin no-scrollbar">
          {days.map((day) => {
            const isSelected = day.dateStr === selectedDate;

            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => handleDateClick(day.dateStr)}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[70px] py-2.5 px-2 rounded-2xl border transition-all text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0",
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary ring-offset-2 scale-[1.02] font-semibold"
                    : "border-border/70 bg-card hover:border-primary/50 hover:bg-muted/40 text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="text-[11px] uppercase tracking-wider font-semibold opacity-85">
                  {day.dayName}
                </span>
                <span
                  className={cn(
                    "text-lg font-extrabold my-0.5",
                    isSelected ? "text-primary-foreground" : "text-foreground"
                  )}
                >
                  {day.dayNumber}
                </span>
                <span className="text-[10px] opacity-80">{day.monthName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. TIME SLOTS PICKER */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-primary" />
            <h3 className="font-bold text-sm text-foreground">
              2. Select a Time · {formattedDayTitle}
            </h3>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Globe className="size-3 text-primary" />
            <span>Times shown in {tenant.timezone}</span>
          </div>
        </div>

        {/* Loading state during client transition */}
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
              onClick={() => setStep("details")}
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
