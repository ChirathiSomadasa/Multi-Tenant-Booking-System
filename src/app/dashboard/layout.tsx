import * as React from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { requireSession } from "@/lib/session";
import { SignOutButton } from "@/components/auth/sign-out-button";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Shell Header */}
      <header className="border-border/60 bg-background/95 sticky top-0 z-40 w-full border-b backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 font-bold">
              <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-sm">
                <Calendar className="size-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                BookEase
              </span>
            </Link>

            <nav className="flex items-center gap-5 text-sm font-medium">
              <Link
                href="/dashboard"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Overview
              </Link>
              <Link
                href="/dashboard/bookings"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Bookings
              </Link>
              <Link
                href="/dashboard/services"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Services
              </Link>
              <Link
                href="/dashboard/settings"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Settings
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-muted-foreground text-sm font-medium">
              {session.user.email}
            </span>
            <SignOutButton variant="outline" size="sm" />
          </div>
        </div>
      </header>

      {/* Main Shell Content */}
      <main className="container mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
