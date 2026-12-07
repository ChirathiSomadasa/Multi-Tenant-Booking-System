"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Clock,
  ArrowRight,
  Loader2,
  CalendarX2,
  Info,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cancelBookingAction } from "@/app/actions/booking";
import { cn } from "@/lib/utils";

interface CancelClientProps {
  tenantSlug: string;
  cancelToken: string;
  status: string;
  isPast: boolean;
  canCancelBooking: boolean;
  tenantName: string;
}

export function CancelClient({
  tenantSlug,
  cancelToken,
  status,
  isPast,
  canCancelBooking,
  tenantName,
}: CancelClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [hasCancelled, setHasCancelled] = React.useState(
    status === "CANCELLED"
  );
  const [error, setError] = React.useState<string | null>(null);

  async function handleConfirmCancel() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await cancelBookingAction(tenantSlug, cancelToken);
        if (res.success) {
          setHasCancelled(true);
          router.refresh();
        } else {
          setError(res.message || "Failed to cancel appointment.");
        }
      } catch {
        setError(
          "An unexpected error occurred while processing your cancellation."
        );
      }
    });
  }

  // 1. Already Cancelled
  if (hasCancelled || status === "CANCELLED") {
    return (
      <div className="space-y-6">
        <div className="space-y-3 text-center">
          <div className="bg-destructive/10 text-destructive mx-auto inline-flex size-14 items-center justify-center rounded-2xl">
            <CalendarX2 className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-destructive text-xs font-semibold tracking-wider uppercase">
              Appointment Cancelled
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              This appointment is cancelled
            </h1>
            <p className="text-muted-foreground mx-auto max-w-md text-sm">
              Your appointment with{" "}
              <span className="text-foreground font-semibold">
                {tenantName}
              </span>{" "}
              has been cancelled and the time slot has been released.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Link
            href={`/b/${tenantSlug}`}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 w-full gap-2 rounded-xl text-center font-semibold sm:flex-1"
            )}
          >
            <span>Book a New Appointment</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 2. Past Appointment
  if (isPast) {
    return (
      <div className="space-y-6">
        <div className="space-y-3 text-center">
          <div className="bg-muted text-muted-foreground mx-auto inline-flex size-14 items-center justify-center rounded-2xl">
            <Clock className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              Past Appointment
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Appointment has passed
            </h1>
            <p className="text-muted-foreground mx-auto max-w-md text-sm">
              This appointment has already taken place and cannot be cancelled
              online.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Link
            href={`/b/${tenantSlug}`}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 w-full gap-2 rounded-xl text-center font-semibold sm:flex-1"
            )}
          >
            <span>Book Another Appointment</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 3. Outside 2-hour window
  if (!canCancelBooking) {
    return (
      <div className="space-y-6">
        <div className="space-y-3 text-center">
          <div className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
            <AlertTriangle className="size-7" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-amber-700 uppercase dark:text-amber-400">
              Cancellation Window Closed
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Too close to start time
            </h1>
            <p className="text-muted-foreground mx-auto max-w-md text-sm">
              Appointments can only be cancelled online up to 2 hours before the
              scheduled start. Please contact{" "}
              <span className="text-foreground font-semibold">
                {tenantName}
              </span>{" "}
              directly.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Link
            href={`/b/${tenantSlug}/confirmed/${cancelToken}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 w-full rounded-xl text-center sm:flex-1"
            )}
          >
            View Appointment Details
          </Link>
          <Link
            href={`/b/${tenantSlug}`}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "h-11 w-full gap-2 rounded-xl text-center font-semibold sm:flex-1"
            )}
          >
            <span>Return to {tenantName}</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 4. Cancellable
  return (
    <div className="space-y-6">
      <div className="space-y-3 text-center">
        <div className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
          <AlertTriangle className="size-7" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-amber-700 uppercase dark:text-amber-400">
            Cancel Appointment
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Are you sure you want to cancel?
          </h1>
          <p className="text-muted-foreground mx-auto max-w-md text-sm">
            Cancelling releases your time slot so others can book it. This
            action cannot be undone.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-2 rounded-xl border p-4 text-xs font-medium"
        >
          <AlertTriangle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-900 dark:text-amber-300">
        <Info className="mt-0.5 size-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          You are cancelling your booking with{" "}
          <span className="font-semibold">{tenantName}</span>. If you only need
          to change your time, cancel now and select a new slot on their booking
          page.
        </p>
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Link
          href={`/b/${tenantSlug}/confirmed/${cancelToken}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 w-full rounded-xl text-center sm:flex-1"
          )}
        >
          Keep Appointment
        </Link>
        <Button
          type="button"
          variant="destructive"
          size="lg"
          disabled={isPending}
          onClick={handleConfirmCancel}
          className="h-11 w-full gap-2 rounded-xl text-center font-semibold sm:flex-1"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Cancelling...</span>
            </>
          ) : (
            <>
              <CalendarX2 className="size-4" />
              <span>Yes, Cancel Appointment</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
