import React, { Suspense } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Globe,
  ShieldCheck,
  Mail,
  Check,
  Sparkles,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { NavAuthButtons } from "@/components/auth/nav-auth-buttons";
import { HeroCtaButtons } from "@/components/auth/hero-cta-buttons";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";

export default function Home() {
  return (
    <div className="bg-background text-foreground relative flex min-h-screen flex-col overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      {/* Auth error notification banner (shown when redirect params like ?error=account_not_linked are present) */}
      <Suspense fallback={null}>
        <AuthErrorBanner />
      </Suspense>

      {/* Decorative ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-[650px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-primary/10 via-indigo-500/10 to-sky-400/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[600px] -left-48 size-[500px] rounded-full bg-indigo-500/5 blur-[120px]"
      />

      {/* 1. Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl transition-all">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg"
          >
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground shadow-sm shadow-primary/20 transition-transform group-hover:scale-105">
              <Calendar className="size-5" />
            </div>
            <span className="bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-xl font-extrabold tracking-tight">
              BookEase
            </span>
          </Link>

          {/* Navigation Links */}
          <nav
            aria-label="Main Navigation"
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
          >
            <a
              href="#features"
              className="transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-1.5 py-0.5"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-1.5 py-0.5"
            >
              How it works
            </a>
          </nav>

          {/* Session-Aware Auth Buttons */}
          <NavAuthButtons />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* 2. Hero Section (Two Columns on Desktop) */}
        <section className="container mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            {/* Left Column: Value Proposition & Call to Action */}
            <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur-md">
                <span className="size-2 rounded-full bg-primary animate-pulse" />
                <span>Booking for local businesses</span>
              </div>

              {/* H1 Headline */}
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-foreground leading-[1.12]">
                Let customers book you{" "}
                <span className="bg-gradient-to-r from-primary via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  in seconds
                </span>
              </h1>

              {/* Subheading */}
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Create your workspace, set your weekly hours, and give clients a
                clean, fast booking page that runs 24/7 without scheduling conflicts.
              </p>

              {/* CTA Buttons Island */}
              <div className="mt-8 w-full">
                <HeroCtaButtons align="left" />
              </div>

              {/* Reassurance Copy */}
              <p className="mt-3 text-xs font-medium text-muted-foreground/80">
                Free to start · No card needed
              </p>
            </div>

            {/* Right Column: Decorative Booking Card Mockup (Tailwind Only, Zero Images) */}
            <div className="w-full lg:col-span-5" aria-label="Interactive Booking Preview Demonstration">
              <div className="relative mx-auto max-w-md rounded-2xl border border-border/80 bg-card p-5 shadow-xl sm:p-6">
                {/* Business Info Header */}
                <div className="flex items-center justify-between border-b border-border/60 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      <h3 className="text-sm font-bold text-foreground">
                        Sunrise Studio
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Hair & Grooming · Asia/Colombo
                    </p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    Open Now
                  </span>
                </div>

                {/* Service Selection Mockup */}
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Select a service
                  </p>
                  {/* Selected Service */}
                  <div className="flex items-center justify-between rounded-xl border border-primary bg-primary/5 p-3 text-left transition-colors">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3 stroke-[3]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">
                          Signature Haircut
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          45 min duration
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-primary">$45</span>
                  </div>

                  {/* Secondary Service */}
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 p-3 text-left opacity-75">
                    <div className="flex items-center gap-2.5">
                      <div className="size-5 rounded-full border border-border/80" />
                      <div>
                        <p className="text-xs font-medium text-foreground">
                          Beard Styling & Trim
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          20 min duration
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-muted-foreground">
                      $25
                    </span>
                  </div>
                </div>

                {/* Date Strip Mockup */}
                <div className="mt-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Available Dates
                  </p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    <div className="flex flex-col items-center rounded-lg border border-border/60 bg-muted/20 py-1.5 text-center">
                      <span className="text-[10px] text-muted-foreground">Mon</span>
                      <span className="text-xs font-bold text-foreground">27</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-primary bg-primary text-primary-foreground py-1.5 text-center shadow-sm">
                      <span className="text-[10px] font-medium text-primary-foreground/90">
                        Tue
                      </span>
                      <span className="text-xs font-extrabold">28</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-border/60 bg-muted/20 py-1.5 text-center">
                      <span className="text-[10px] text-muted-foreground">Wed</span>
                      <span className="text-xs font-bold text-foreground">29</span>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border border-border/60 bg-muted/20 py-1.5 text-center">
                      <span className="text-[10px] text-muted-foreground">Thu</span>
                      <span className="text-xs font-bold text-foreground">30</span>
                    </div>
                  </div>
                </div>

                {/* Time Slots Mockup */}
                <div className="mt-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Available Times (UTC+05:30)
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <div className="rounded-lg border border-border/60 bg-muted/20 py-1.5 text-center text-xs font-medium text-foreground">
                      09:30 AM
                    </div>
                    <div className="rounded-lg border border-primary bg-primary/10 py-1.5 text-center text-xs font-bold text-primary ring-1 ring-primary">
                      11:00 AM
                    </div>
                    <div className="rounded-lg border border-border/60 bg-muted/20 py-1.5 text-center text-xs font-medium text-foreground">
                      02:15 PM
                    </div>
                  </div>
                </div>

                {/* Confirm Action Button */}
                <button
                  type="button"
                  disabled
                  className="mt-5 w-full rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-95 disabled:opacity-90"
                >
                  Confirm Appointment
                </button>
              </div>
            </div>
          </div>
        </section>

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
                <HeroCtaButtons align="center" />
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
