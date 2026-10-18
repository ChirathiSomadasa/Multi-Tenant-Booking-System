"use client";

import Link from "next/link";
import {
  Calendar,
  Building2,
  Clock,
  Scissors,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { useSession } from "@/lib/auth-client";
import { cn } from "cn";

export default function OnboardingPage() {
  const { data: session } = useSession();
  const user = session?.user;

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
        <SignOutButton
          variant="outline"
          size="sm"
          className="h-8 rounded-lg text-xs"
        />
      </header>

      {/* Main Content Card */}
      <main className="container mx-auto my-auto max-w-xl py-8">
        <Card className="glass-card border-border/70 space-y-6 rounded-3xl p-6 shadow-2xl sm:p-8">
          <CardHeader className="space-y-2 p-0">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600">
              <CheckCircle2 className="size-3.5" />
              <span>Account Created Successfully</span>
            </div>
            <CardTitle className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome aboard,{" "}
              {user?.name || user?.email?.split("@")[0] || "Explorer"}! 🎉
            </CardTitle>
            <CardDescription className="text-muted-foreground text-sm">
              Your account is ready. Your workspace has been initialized with
              the seeded salon environment.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 p-0">
            {/* Workspace Preview Card */}
            <div className="border-border/60 bg-card space-y-3 rounded-2xl border p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
                    <Building2 className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-foreground text-sm font-bold">
                      Sunrise Salon
                    </h3>
                    <p className="text-muted-foreground font-mono text-xs">
                      sunrise-salon • Asia/Colombo
                    </p>
                  </div>
                </div>
                <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">
                  Ready
                </span>
              </div>

              <div className="border-border/50 text-muted-foreground grid grid-cols-2 gap-2 border-t pt-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <Scissors className="text-primary size-3.5" />
                  <span>3 Active Services</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="text-primary size-3.5" />
                  <span>Mon-Fri 09:00 - 17:00</span>
                </div>
              </div>
            </div>

            <div className="bg-primary/5 border-primary/20 text-muted-foreground flex items-start gap-3 rounded-2xl border p-4 text-xs">
              <Sparkles className="text-primary mt-0.5 size-4 shrink-0" />
              <span>
                Your dashboard includes a live overview of appointments, staff
                availability schedules, service buffer times, and your shareable
                client booking link.
              </span>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "shadow-primary/20 h-11 flex-1 gap-2 rounded-xl text-sm font-bold shadow-md"
                )}
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="size-4" />
              </Link>
              <SignOutButton
                variant="outline"
                className="h-11 rounded-xl text-xs sm:w-auto"
              />
            </div>
          </CardContent>

          <CardFooter className="border-border/40 justify-center border-t p-0 pt-2">
            <p className="text-muted-foreground text-xs">
              Signed in as{" "}
              <span className="text-foreground font-semibold">
                {user?.email || "User"}
              </span>
            </p>
          </CardFooter>
        </Card>
      </main>

      {/* Bottom Footer */}
      <footer className="text-muted-foreground container mx-auto max-w-4xl py-4 text-center text-xs">
        BookEase Multi-Tenant Booking System &copy; 2026
      </footer>
    </div>
  );
}
