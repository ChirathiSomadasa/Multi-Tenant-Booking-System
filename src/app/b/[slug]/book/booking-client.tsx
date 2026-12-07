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
  Loader2,
  User,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBookingAction } from "@/app/actions/booking";
import {
  formatDuration,
  formatPrice,
  formatSlotDisplay,
  type DayOption,
} from "@/lib/booking-dates";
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
      router.push(
        `/b/${tenant.slug}/book?service=${service.id}&date=${dateStr}`
      );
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

  const currentDay = days.find((d) => d.dateStr === selectedDate) || days[0];
  const formattedDayTitle = `${currentDay.dayName}, ${currentDay.monthName} ${currentDay.dayNumber}`;

  async function handleBookingSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedSlotIso) return;

    setSlotTakenError(false);
    setGeneralError(null);
    setFieldErrors({});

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

  return (
    <div className="space-y-8">
      {/* Top Bar: Back Link & Step Progress Indicator */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {step === "details" ? (
          <button
            type="button"
            onClick={() => setStep("select")}
            className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1.5 rounded-lg py-1 text-xs font-medium transition-colors sm:text-sm"
          >
            <ArrowLeft className="size-4" />
            <span>Change time or date</span>
          </button>
        ) : (
          <Link
            href={`/b/${tenant.slug}`}
            className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1.5 rounded-lg py-1 text-xs font-medium transition-colors sm:text-sm"
          >
            <ArrowLeft className="size-4" />
            <span>Back to all services</span>
          </Link>
        )}

        {/* Stepper */}
        <nav aria-label="Booking progress" className="flex items-center gap-2 text-xs">
          <Link
            href={`/b/${tenant.slug}`}
            className="text-primary hover:underline inline-flex items-center gap-1.5 font-medium"
          >
            <span className="bg-primary text-primary-foreground flex size-5 items-center justify-center rounded-full text-[11px]">
              <Check className="size-3" />
            </span>
            <span>Service</span>
          </Link>
          <span className="bg-border h-px w-4" aria-hidden="true" />
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-medium",
              step === "select" ? "text-foreground" : "text-primary"
            )}
          >
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[11px] font-semibold",
                step === "select"
                  ? "bg-primary text-primary-foreground"
                  : "bg-primary text-primary-foreground"
              )}
            >
              {step === "details" ? <Check className="size-3" /> : "2"}
            </span>
            <span>Date &amp; Time</span>
          </span>
          <span className="bg-border h-px w-4" aria-hidden="true" />
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-medium",
              step === "details" ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[11px] font-semibold",
                step === "details"
                  ? "bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground border"
              )}
            >
              3
            </span>
            <span>Details</span>
          </span>
        </nav>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left / Main Interactive Column */}
        <div className="space-y-8 lg:col-span-8">
          {step === "select" ? (
            <>
              {/* 1. Date Selection */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="text-primary size-4" />
                    <h1 className="text-foreground text-base font-semibold tracking-tight sm:text-lg">
                      Choose a date
                    </h1>
                  </div>
                  <span className="text-muted-foreground text-xs">
                    Next 30 days
                  </span>
                </div>

                <div className="no-scrollbar flex gap-2 overflow-x-auto pt-1 pb-2">
                  {days.map((day) => {
                    const isSelected = day.dateStr === selectedDate;
                    return (
                      <button
                        key={day.dateStr}
                        type="button"
                        onClick={() => handleDateClick(day.dateStr)}
                        className={cn(
                          "focus-visible:ring-primary flex min-w-[72px] shrink-0 flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-xs transition-all focus-visible:ring-2 focus-visible:outline-none active:scale-[0.98]",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground shadow-sm"
                            : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                        )}
                      >
                        <span className="text-[11px] font-medium tracking-wider uppercase opacity-85">
                          {day.dayName}
                        </span>
                        <span
                          className={cn(
                            "my-0.5 text-lg font-semibold tabular-nums",
                            isSelected
                              ? "text-primary-foreground"
                              : "text-foreground"
                          )}
                        >
                          {day.dayNumber}
                        </span>
                        <span className="text-[10px] opacity-80">
                          {day.monthName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Time Slots Picker */}
              <section className="border-border space-y-4 border-t pt-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <Clock className="text-primary size-4" />
                    <h2 className="text-foreground text-base font-semibold tracking-tight sm:text-lg">
                      Available times · {formattedDayTitle}
                    </h2>
                  </div>
                  <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <Globe className="text-primary size-3.5" />
                    <span>{tenant.timezone}</span>
                  </div>
                </div>

                {isPending ? (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="bg-muted h-11 animate-pulse rounded-xl"
                      />
                    ))}
                  </div>
                ) : slots.length === 0 ? (
                  <div className="border-border bg-card rounded-2xl border p-10 text-center">
                    <div className="bg-muted text-muted-foreground mx-auto mb-3 flex size-10 items-center justify-center rounded-xl">
                      <AlertCircle className="size-5" />
                    </div>
                    <h3 className="text-sm font-semibold">
                      No open times on {formattedDayTitle}
                    </h3>
                    <p className="text-muted-foreground mx-auto mt-1 max-w-xs text-xs leading-relaxed">
                      Please select another date from the strip above to view
                      available appointment times.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                    {slots.map((slot) => {
                      const iso = slot.toISOString();
                      const isSelected = selectedSlotIso === iso;
                      const formattedTime = formatSlotDisplay(
                        slot,
                        tenant.timezone
                      );

                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => handleSelectSlot(iso)}
                          className={cn(
                            "focus-visible:ring-primary flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold tabular-nums transition-all focus-visible:ring-2 focus-visible:outline-none active:scale-[0.98]",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground shadow-sm"
                              : "border-border bg-card text-foreground hover:border-primary/60 hover:bg-accent/50"
                          )}
                        >
                          {isSelected && <Check className="size-3.5 stroke-[2.5]" />}
                          <span>{formattedTime}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          ) : (
            /* Step 2: Customer Contact Details */
            <section className="space-y-5">
              {/* Slot Taken Alert */}
              {slotTakenError && (
                <div
                  role="alert"
                  className="border-destructive/40 bg-destructive/10 text-destructive space-y-3 rounded-2xl border p-5"
                >
                  <div className="flex items-center gap-2.5 text-sm font-semibold">
                    <AlertCircle className="size-5 shrink-0" />
                    <span>That time was just booked</span>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Another customer just reserved this exact appointment time.
                    Please pick another available time slot from the calendar.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-destructive/30 hover:bg-destructive/10 gap-2 rounded-xl text-xs font-semibold"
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
              )}

              {/* General Error Banner */}
              {generalError && !slotTakenError && (
                <div
                  role="alert"
                  className="border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-2 rounded-xl border p-3.5 text-xs font-medium"
                >
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{generalError}</span>
                </div>
              )}

              <div className="border-border bg-card rounded-2xl border p-6 shadow-xs sm:p-8">
                <div className="mb-6">
                  <h1 className="text-foreground text-xl font-semibold tracking-tight">
                    Your contact information
                  </h1>
                  <p className="text-muted-foreground mt-1 text-sm">
                    We will send your booking confirmation and cancellation link
                    to this email.
                  </p>
                </div>

                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="customer-name"
                      className="text-xs font-semibold"
                    >
                      Full Name <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <User className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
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
                          if (fieldErrors.name)
                            setFieldErrors((prev) => ({
                              ...prev,
                              name: undefined,
                            }));
                        }}
                        className={cn(
                          "h-10 rounded-xl pl-9",
                          fieldErrors.name &&
                            "border-destructive focus-visible:ring-destructive/30"
                        )}
                        disabled={isSubmitting}
                      />
                    </div>
                    {fieldErrors.name && (
                      <p className="text-destructive text-xs font-medium">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="customer-email"
                      className="text-xs font-semibold"
                    >
                      Email Address <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Mail className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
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
                          if (fieldErrors.email)
                            setFieldErrors((prev) => ({
                              ...prev,
                              email: undefined,
                            }));
                        }}
                        className={cn(
                          "h-10 rounded-xl pl-9",
                          fieldErrors.email &&
                            "border-destructive focus-visible:ring-destructive/30"
                        )}
                        disabled={isSubmitting}
                      />
                    </div>
                    {fieldErrors.email && (
                      <p className="text-destructive text-xs font-medium">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Phone (Optional) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor="customer-phone"
                        className="text-xs font-semibold"
                      >
                        Phone Number
                      </Label>
                      <span className="text-muted-foreground text-[11px]">
                        Optional
                      </span>
                    </div>
                    <div className="relative">
                      <Phone className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
                      <Input
                        id="customer-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+1 (555) 000-0000"
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          if (fieldErrors.phone)
                            setFieldErrors((prev) => ({
                              ...prev,
                              phone: undefined,
                            }));
                        }}
                        className={cn(
                          "h-10 rounded-xl pl-9",
                          fieldErrors.phone &&
                            "border-destructive focus-visible:ring-destructive/30"
                        )}
                        disabled={isSubmitting}
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p className="text-destructive text-xs font-medium">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-3">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting || slotTakenError}
                      className="h-11 w-full gap-2 rounded-xl font-semibold shadow-sm transition-all active:scale-[0.99]"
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
                    <p className="text-muted-foreground mt-2.5 text-center text-xs">
                      Free to book · No payment required now
                    </p>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>

        {/* Right Sticky Summary Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="border-border bg-card rounded-2xl border p-6 shadow-xs">
            <div className="border-border flex items-center justify-between border-b pb-4">
              <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                Booking Summary
              </span>
              <Link
                href={`/b/${tenant.slug}`}
                className="text-primary text-xs font-semibold hover:underline"
              >
                Change service
              </Link>
            </div>

            <div className="space-y-4 py-5">
              <div>
                <p className="text-muted-foreground text-xs">{tenant.name}</p>
                <h3 className="text-foreground mt-0.5 text-lg font-semibold tracking-tight">
                  {service.name}
                </h3>
              </div>

              <div className="border-border space-y-2.5 border-t pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-xs">Duration</span>
                  <span className="font-medium tabular-nums">
                    {formatDuration(service.durationMin)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-xs">Date</span>
                  <span className="font-medium">{formattedDayTitle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-xs">Time</span>
                  <span
                    className={cn(
                      "font-medium tabular-nums",
                      selectedSlotIso ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {selectedSlotIso
                      ? formatSlotDisplay(
                          new Date(selectedSlotIso),
                          tenant.timezone
                        )
                      : "Select a slot"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-xs">Price</span>
                  <span className="text-foreground font-semibold tabular-nums">
                    {formatPrice(service.priceCents)}
                  </span>
                </div>
              </div>
            </div>

            {step === "select" && (
              <div className="border-border border-t pt-4">
                <Button
                  type="button"
                  size="lg"
                  disabled={!selectedSlotIso}
                  onClick={() => setStep("details")}
                  className="h-11 w-full gap-2 rounded-xl font-semibold shadow-xs transition-all active:scale-[0.99]"
                >
                  <span>
                    {selectedSlotIso
                      ? "Continue to Details"
                      : "Pick a time to continue"}
                  </span>
                  {selectedSlotIso && <ArrowRight className="size-4" />}
                </Button>
              </div>
            )}

            <div className="text-muted-foreground mt-4 flex items-center gap-2 text-xs">
              <ShieldCheck className="text-primary size-4 shrink-0" />
              <span>Instant email confirmation included.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
