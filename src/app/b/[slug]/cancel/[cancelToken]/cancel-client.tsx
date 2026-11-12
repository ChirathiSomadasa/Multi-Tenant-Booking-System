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
import { Card } from "@/components/ui/card";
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
  const [hasCancelled, setHasCancelled] = React.useState(status === "CANCELLED");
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
        setError("An unexpected error occurred while processing your cancellation.");
      }
    });
  }

  // 1. STATE: Already Cancelled
  if (hasCancelled || status === "CANCELLED") {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-8 ring-destructive/5 animate-in zoom-in-50 duration-300">
            <CalendarX2 className="size-8" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-destructive/10 text-destructive mb-2">
              Appointment Cancelled
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              This appointment is cancelled
            </h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              Your appointment with <span className="font-semibold text-foreground">{tenantName}</span> has been cancelled and the time slot has been released.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href={`/b/${tenantSlug}`}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:flex-1 h-11 rounded-xl font-bold gap-2 text-center"
            )}
          >
            <span>Book a New Appointment</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 2. STATE: Past Appointment
  if (isPast) {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground ring-8 ring-muted/50">
            <Clock className="size-8" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground mb-2">
              Past Appointment
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Appointment has passed
            </h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              This appointment has already taken place and cannot be cancelled online.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href={`/b/${tenantSlug}`}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:flex-1 h-11 rounded-xl font-bold gap-2 text-center"
            )}
          >
            <span>Book Another Appointment</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 3. STATE: Outside 2-hour window (too late to cancel online)
  if (!canCancelBooking) {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 ring-8 ring-amber-500/5">
            <AlertTriangle className="size-8" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 mb-2">
              Cancellation Window Closed
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Too close to start time
            </h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              Appointments can only be cancelled up to 2 hours before the scheduled time. Because your appointment is starting shortly, please contact <span className="font-semibold text-foreground">{tenantName}</span> directly.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href={`/b/${tenantSlug}/confirmed/${cancelToken}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full sm:flex-1 h-11 rounded-xl text-center"
            )}
          >
            View Appointment Details
          </Link>
          <Link
            href={`/b/${tenantSlug}`}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:flex-1 h-11 rounded-xl font-bold gap-2 text-center"
            )}
          >
            <span>Return to {tenantName}</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 4. STATE: Cancellable
  return (
    <div className="space-y-6">
      <div className="text-center space-y-3">
        <div className="inline-flex size-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 ring-8 ring-amber-500/5 animate-in zoom-in-50 duration-300">
          <AlertTriangle className="size-8" />
        </div>
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 mb-2">
            Cancel Appointment
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Are you sure you want to cancel?
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            Cancelling will release your time slot so others can book it. This action cannot be undone.
          </p>
        </div>
      </div>

      {error && (
        <Card className="border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive flex items-center gap-2">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {/* Warning Notice Card */}
      <Card className="border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5 rounded-xl">
        <Info className="size-4 shrink-0 mt-0.5 text-amber-600" />
        <p className="leading-relaxed">
          You are cancelling your booking with <span className="font-semibold">{tenantName}</span>. If you only need to change your time, you may cancel now and pick a new slot on their booking page.
        </p>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <Link
          href={`/b/${tenantSlug}/confirmed/${cancelToken}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "w-full sm:flex-1 h-11 rounded-xl text-center"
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
          className="w-full sm:flex-1 h-11 rounded-xl font-bold gap-2 text-center"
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
