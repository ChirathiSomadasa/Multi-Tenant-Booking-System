import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  Sparkles,
  ShieldCheck,
  Clock,
  ArrowLeft,
  Star,
  CheckCircle2,
} from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background relative min-h-screen w-full overflow-hidden lg:grid lg:grid-cols-2">
      {/* Left Column: Visual Brand Showcase (visible on lg screens) */}
      <div className="from-primary/95 via-primary to-primary/85 text-primary-foreground relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br p-12 lg:flex">
        {/* Ambient Glowing Background Blobs */}
        <div className="animate-pulse-glow absolute -top-24 -left-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="animate-float-delayed absolute -right-24 -bottom-24 size-96 rounded-full bg-purple-400/20 blur-3xl" />
        <div className="animate-float absolute top-1/2 left-1/3 size-64 rounded-full bg-blue-300/10 blur-2xl" />

        {/* Top Branding */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight transition-opacity hover:opacity-90"
          >
            <div className="text-primary flex size-10 items-center justify-center rounded-xl bg-white shadow-md">
              <Calendar className="size-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-white">
              BookEase
            </span>
          </Link>
        </div>

        {/* Center Content & Value Proposition */}
        <div className="relative z-10 my-auto max-w-lg space-y-6 py-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
            <Sparkles className="size-3.5" />
            <span>Multi-Tenant Scheduling Platform</span>
          </div>

          <h2 className="text-4xl leading-tight font-extrabold tracking-tight text-white">
            Effortless appointments for multi-tenant teams and studios.
          </h2>

          <p className="text-base leading-relaxed text-white/80">
            Manage your salon, clinic, or consulting agency with isolated
            business timezones, minute-precision staff availability, and instant
            client booking.
          </p>

          {/* Feature Highlights */}
          <div className="grid gap-3 pt-2">
            <div className="flex items-center gap-3 text-sm text-white/90">
              <div className="flex size-6 items-center justify-center rounded-full bg-white/20">
                <CheckCircle2 className="size-3.5 text-white" />
              </div>
              <span>Isolated tenant data with custom business hours</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white/90">
              <div className="flex size-6 items-center justify-center rounded-full bg-white/20">
                <Clock className="size-3.5 text-white" />
              </div>
              <span>Automated conflict prevention and buffer management</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white/90">
              <div className="flex size-6 items-center justify-center rounded-full bg-white/20">
                <ShieldCheck className="size-3.5 text-white" />
              </div>
              <span>Production-grade security and session encryption</span>
            </div>
          </div>

          {/* Testimonial Quote Card */}
          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-5 shadow-xl backdrop-blur-md">
            <div className="mb-2 flex gap-1 text-amber-300">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="size-4 fill-amber-300 text-amber-300"
                />
              ))}
            </div>
            <p className="text-sm leading-snug text-white/90 italic">
              &ldquo;BookEase replaced three separate tools for Sunrise Salon.
              Our staff schedules and client bookings are in complete
              harmony.&rdquo;
            </p>
            <div className="mt-3 flex items-center gap-3">
              <div className="text-primary flex size-8 items-center justify-center rounded-full bg-white text-xs font-bold">
                EV
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Elena Vance</p>
                <p className="text-[11px] text-white/70">
                  Founder, Sunrise Salon
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/70">
          <span>&copy; 2026 BookEase Inc.</span>
          <span className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
            Live System Uptime 99.9%
          </span>
        </div>
      </div>

      {/* Right Column: Auth Form Area */}
      <div className="bg-muted/20 relative flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12">
        {/* Subtle Ambient Glow for Auth Form */}
        <div className="bg-primary/10 pointer-events-none absolute top-10 right-10 size-72 rounded-full blur-3xl" />
        <div className="bg-accent/20 pointer-events-none absolute bottom-10 left-10 size-72 rounded-full blur-3xl" />

        {/* Back to Home Button */}
        <div className="absolute top-6 left-6 z-20">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Mobile Header Branding (visible only when left column is hidden) */}
        <div className="mb-6 flex flex-col items-center text-center lg:hidden">
          <Link
            href="/"
            className="mb-1 flex items-center gap-2 text-xl font-bold"
          >
            <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg shadow-sm">
              <Calendar className="size-4" />
            </div>
            <span>BookEase</span>
          </Link>
          <p className="text-muted-foreground text-xs">
            Multi-Tenant Appointment Platform
          </p>
        </div>

        {/* Auth Form Container */}
        <div className="relative z-10 w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
