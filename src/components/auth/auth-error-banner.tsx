"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, X, ArrowRight } from "lucide-react";
import Link from "next/link";

export function AuthErrorBanner() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const [isDismissed, setIsDismissed] = React.useState(false);

  if (!error || isDismissed) {
    return null;
  }

  let title = "Authentication notice";
  let description = "An issue occurred during sign in. Please try again.";

  if (error === "account_not_linked") {
    title = "Account Linking Notice";
    description =
      "An account with this email address already exists. Automatic Google account linking has now been updated. Please sign in with Google again or log in with your email and password.";
  } else if (error === "state_mismatch") {
    title = "Session Expired";
    description =
      "Your authentication session expired or origin was mismatched. Please try signing in again.";
  }

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-3 relative z-50">
      <div className="container mx-auto max-w-6xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm">
          <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <span className="font-semibold">{title}: </span>
            <span>{description}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/login"
            className="text-xs font-semibold underline underline-offset-4 hover:opacity-80 inline-flex items-center gap-1"
          >
            <span>Go to Login</span>
            <ArrowRight className="size-3" />
          </Link>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="p-1 rounded-md hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 transition-colors"
            aria-label="Dismiss banner"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
