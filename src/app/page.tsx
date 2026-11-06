import React, { Suspense } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Globe,
  ShieldCheck,
  Mail,
  Sparkles,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { HeroSlideshow } from "@/components/landing/hero-slideshow";
import { HeroCtaButtons } from "@/components/auth/hero-cta-buttons";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";

export default function Home() {
  return (
    <div className="bg-background text-foreground relative flex min-h-screen flex-col overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      {/* Auth error notification banner (shown when redirect params like ?error=account_not_linked are present) */}
      <Suspense fallback={null}>
        <AuthErrorBanner />
      </Suspense>

      {/* 1. Fixed Transparent / Blurred Navigation Bar */}
      <LandingNavbar />

      {/* Main Content */}
      <main className="flex-1">
        {/* 2. Full-Screen Background Image Slideshow Hero */}
        <HeroSlideshow />

        {/* 3. Features Grid Section (4 Cards) */}
        <section
          id="features"
          className="border-t border-border/50 bg-muted/20 py-16 sm:py-24"
        >
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" />
                <span>Everything you need</span>
              </div>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Built specifically for appointment-based teams
              </h2>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                Everything required to accept bookings cleanly without endless
                back-and-forth messages.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              {/* Feature 1 */}
              <Card className="border-border/70 bg-card/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Globe className="size-5" />
                  </div>
                  <CardTitle className="text-lg">Your own booking page</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-muted-foreground">
                  Get a dedicated public booking link at{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    /b/[your-slug]
                  </code>
                  . Clients browse your services and pick times in seconds without
                  needing to create an account.
                </CardContent>
              </Card>

              {/* Feature 2 */}
              <Card className="border-border/70 bg-card/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Clock className="size-5" />
                  </div>
                  <CardTitle className="text-lg">Smart availability</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-muted-foreground">
                  Define working hours per staff member in minutes from midnight.
                  The booking engine automatically handles custom service
                  durations, cleanup buffer times, and holidays.
                </CardContent>
              </Card>

              {/* Feature 3 */}
              <Card className="border-border/70 bg-card/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="size-5" />
                  </div>
                  <CardTitle className="text-lg">No double bookings</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-muted-foreground">
                  Database-level isolation and strict conflict checks prevent
                  overlapping appointments. Once a time slot is taken, it is
                  immediately removed for all other customers.
                </CardContent>
              </Card>

              {/* Feature 4 */}
              <Card className="border-border/70 bg-card/70 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                    <Mail className="size-5" />
                  </div>
                  <CardTitle className="text-lg">Email confirmations</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-muted-foreground">
                  Automated email receipts keep both your staff and your customers
                  in sync. Includes secure, unguessable cancellation links for easy
                  client self-service up to 2 hours before appointments.
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* 4. How It Works Section (3 Numbered Steps) */}
        <section id="how-it-works" className="py-16 sm:py-24">
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <span>Simple 3-step setup</span>
              </div>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                How BookEase works
              </h2>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                Go from registration to your first confirmed client booking in
                under five minutes.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {/* Step 1 */}
              <div className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground">
                  1
                </div>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  Create workspace
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Sign up with Google or email, pick your business name, claim
                  your URL slug, and select your operating timezone.
                </p>
              </div>

              {/* Step 2 */}
              <div className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground">
                  2
                </div>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  Add services and hours
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  List the services you provide with prices and durations.
                  Configure your weekly working schedule and buffer intervals.
                </p>
              </div>

              {/* Step 3 */}
              <div className="relative rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground">
                  3
                </div>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  Share your link
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Share your public booking page link with customers via message,
                  social bio, or website. Start receiving confirmed appointments.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Final Call-to-Action Band */}
        <section className="container mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary via-primary/95 to-indigo-700 p-8 text-center text-white shadow-xl sm:p-12">
            {/* Subtle radial highlights */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full bg-purple-400/20 blur-2xl"
            />

            <div className="relative z-10 mx-auto max-w-2xl space-y-4">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
                Ready to simplify your scheduling?
              </h2>
              <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                Join independent businesses and studios running hassle-free
                appointments on BookEase. Free to start, no card required.
              </p>
              <div className="pt-3">
                <HeroCtaButtons align="center" variant="hero" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Accessible Footer */}
      <footer className="border-t border-border/60 bg-muted/30 py-10 text-muted-foreground">
        <div className="container mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-2">
            <div className="flex size-6 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Calendar className="size-3.5" />
            </div>
            <span className="text-sm font-bold text-foreground">BookEase</span>
            <span className="text-xs text-muted-foreground/80">
              — Multi-tenant booking platform
            </span>
          </div>

          {/* Quick Links */}
          <nav aria-label="Footer Navigation" className="flex items-center gap-6 text-xs">
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <Link href="/login" className="transition-colors hover:text-foreground">
              Log in
            </Link>
            <Link href="/signup" className="transition-colors hover:text-foreground">
              Get Started
            </Link>
          </nav>

          {/* Copyright */}
          <p className="text-xs text-muted-foreground/70">
            &copy; 2026 BookEase. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
