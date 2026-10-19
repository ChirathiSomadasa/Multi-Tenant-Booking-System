import * as React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { OnboardingForm } from "./onboarding-form";

export const instant = false;

export default async function OnboardingPage() {
  const session = await requireSession();

  // If the user already has a membership, redirect to /dashboard
  const membership = await db.membership.findFirst({
    where: { userId: session.user.id },
  });

  if (membership) {
    redirect("/dashboard");
  }

  return (
    <div className="bg-muted/20 flex min-h-screen flex-col justify-between p-4 sm:p-6 md:p-10">
      {/* Top Header */}
      <header className="container mx-auto flex max-w-4xl items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-2.5 font-bold">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-sm">
            <Calendar className="size-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            BookEase
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground hidden text-xs sm:inline">
            {session.user.email}
          </span>
          <SignOutButton
            variant="outline"
            size="sm"
            className="h-8 rounded-lg text-xs"
          />
        </div>
      </header>

      {/* Main Content Form */}
      <main className="container mx-auto my-auto max-w-xl py-8">
        <OnboardingForm user={session.user} />
      </main>

      {/* Bottom Footer */}
      <footer className="text-muted-foreground container mx-auto max-w-4xl py-4 text-center text-xs">
        BookEase Multi-Tenant Booking System &copy; 2026
      </footer>
    </div>
  );
}
