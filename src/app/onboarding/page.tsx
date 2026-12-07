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

  const membership = await db.membership.findFirst({
    where: { userId: session.user.id },
  });

  if (membership) {
    redirect("/dashboard");
  }

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col justify-between p-4 sm:p-6 md:p-10">
      {/* Top Header */}
      <header className="container mx-auto flex max-w-4xl items-center justify-between py-2">
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-xs">
            <Calendar className="size-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">BookEase</span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground hidden text-xs sm:inline">
            {session.user.email}
          </span>
          <SignOutButton
            variant="outline"
            size="sm"
            className="h-8 rounded-xl text-xs"
          />
        </div>
      </header>

      {/* Main Content Form */}
      <main className="container mx-auto my-auto max-w-xl py-8">
        <OnboardingForm user={session.user} />
      </main>

      {/* Bottom Footer */}
      <footer className="text-muted-foreground container mx-auto max-w-4xl py-4 text-center text-xs">
        BookEase &copy; 2026
      </footer>
    </div>
  );
}
