import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  Clock,
  ShieldCheck,
  Building2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Star,
  Users2,
  ChevronRight,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { cn } from "cn";

export default function Home() {
  return (
    <div className="bg-background text-foreground selection:bg-primary/20 selection:text-primary relative flex min-h-screen flex-col overflow-x-hidden">
      {/* Dynamic Ambient Background Orbs */}
      <div className="from-primary/15 animate-pulse-glow pointer-events-none absolute -top-40 left-1/2 size-[650px] -translate-x-1/2 rounded-full bg-gradient-to-tr via-purple-500/10 to-sky-400/10 blur-[130px]" />
      <div className="animate-float pointer-events-none absolute top-[600px] -left-48 size-[500px] rounded-full bg-indigo-500/10 blur-[120px]" />
      <div className="animate-float-delayed pointer-events-none absolute top-[900px] -right-48 size-[500px] rounded-full bg-purple-500/10 blur-[120px]" />

      {/* Top Sticky Glassmorphic Navbar */}
      <header className="border-border/50 bg-background/80 sticky top-0 z-50 w-full border-b backdrop-blur-xl transition-all">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-lg font-bold tracking-tight"
          >
            <div className="from-primary to-primary/80 text-primary-foreground shadow-primary/20 flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr shadow-md transition-transform group-hover:scale-105">
              <Calendar className="size-5" />
            </div>
            <span className="from-foreground via-foreground/90 to-foreground/70 bg-gradient-to-r bg-clip-text text-xl font-extrabold tracking-tight">
              BookEase
            </span>
          </Link>

          <nav className="text-muted-foreground hidden items-center gap-6 text-sm font-medium md:flex">
            <a
              href="#features"
              className="hover:text-foreground transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-foreground transition-colors"
            >
              How it works
            </a>
            <a
              href="#testimonials"
              className="hover:text-foreground transition-colors"
            >
              Testimonials
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "hover:bg-muted/80 rounded-xl text-xs font-semibold sm:text-sm"
              )}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "shadow-primary/25 hover:shadow-primary/35 gap-1.5 rounded-xl text-xs font-semibold shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 sm:text-sm"
              )}
            >
              <span>Get Started</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="container mx-auto max-w-6xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24 sm:pb-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-6">
            {/* Animated Pill Badge */}
            <div className="border-primary/25 bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md transition-all">
              <Sparkles className="text-primary animate-spin-slow size-3.5" />
              <span>Next-Generation Multi-Tenant Scheduling Platform</span>
              <ChevronRight className="size-3.5 opacity-70" />
            </div>

            {/* Main Headline */}
            <h1 className="text-foreground text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              Effortless Booking. <br className="hidden sm:inline" />
              <span className="from-primary bg-gradient-to-r via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Infinite Tenants.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-muted-foreground max-w-2xl text-base leading-relaxed sm:text-xl">
              Empower your salons, studios, and staff with autonomous tenant
              workspaces, minute-level availability control, conflict-free
              calendars, and instant client booking.
            </p>

            {/* CTA Buttons */}
            <div className="flex w-full max-w-md flex-col items-center justify-center gap-3.5 pt-2 sm:flex-row">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "shadow-primary/25 hover:shadow-primary/35 h-12 w-full gap-2 rounded-xl px-7 text-base font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
                )}
              >
                <span>Create Free Workspace</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "bg-background/60 hover:bg-muted/80 h-12 w-full rounded-xl px-7 text-base font-semibold backdrop-blur sm:w-auto"
                )}
              >
                Sign In to Dashboard
              </Link>
            </div>

            {/* Social Proof Tags */}
            <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-500" />
                Multi-Tenant Isolation
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-500" />
                Better Auth Security
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-500" />
                Neon Serverless Postgres
              </span>
            </div>

            {/* Hero Visual Preview with 3D Illustration & Floating Badges */}
            <div className="relative mt-10 w-full max-w-5xl">
              {/* Decorative Frame */}
              <div className="border-border/80 from-card to-card/90 relative rounded-2xl border bg-gradient-to-b p-2 shadow-2xl backdrop-blur-xl sm:rounded-3xl sm:p-4">
                {/* Browser Dot Bar */}
                <div className="border-border/40 mb-2 flex items-center justify-between border-b px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <div className="size-3 rounded-full bg-red-400/80" />
                    <div className="size-3 rounded-full bg-amber-400/80" />
                    <div className="size-3 rounded-full bg-emerald-400/80" />
                  </div>
                  <div className="text-muted-foreground/70 bg-muted/50 rounded-md px-3 py-0.5 font-mono text-[11px]">
                    https://bookease.app/sunrise-salon
                  </div>
                  <div className="w-12" />
                </div>

                {/* Dashboard Image */}
                <div className="bg-muted/40 relative aspect-[16/9] w-full overflow-hidden rounded-xl">
                  <Image
                    src="/images/hero-booking-preview.jpg"
                    alt="BookEase Multi-Tenant Scheduling Dashboard Preview"
                    fill
                    priority
                    sizes="(max-width: 1200px) 100vw, 1200px"
                    className="object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>

                {/* Floating Badge 1 (Top Left) */}
                <div className="glass-card animate-float absolute -top-6 -left-4 hidden items-center gap-3 rounded-2xl p-3.5 shadow-xl sm:-left-8 sm:flex">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
                    <Zap className="size-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-foreground text-xs font-bold">
                      Instant Confirmation
                    </p>
                    <p className="text-muted-foreground text-[11px]">
                      Elena V. • Haircut 45 min
                    </p>
                  </div>
                </div>

                {/* Floating Badge 2 (Bottom Right) */}
                <div className="glass-card animate-float-delayed absolute -right-4 -bottom-6 hidden items-center gap-3 rounded-2xl p-3.5 shadow-xl sm:-right-8 sm:flex">
                  <div className="bg-primary/15 text-primary flex size-10 items-center justify-center rounded-xl">
                    <Users2 className="size-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-foreground text-xs font-bold">
                      Staff Availability
                    </p>
                    <p className="text-muted-foreground text-[11px]">
                      09:00 - 17:00 (Asia/Colombo)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Metrics Strip */}
        <section className="border-border/50 bg-muted/30 border-y py-8">
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
              <div>
                <p className="text-foreground text-2xl font-extrabold sm:text-3xl">
                  99.9%
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs font-medium sm:text-sm">
                  Platform Uptime
                </p>
              </div>
              <div>
                <p className="text-foreground text-2xl font-extrabold sm:text-3xl">
                  0
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs font-medium sm:text-sm">
                  Booking Overlaps
                </p>
              </div>
              <div>
                <p className="text-foreground text-2xl font-extrabold sm:text-3xl">
                  50+
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs font-medium sm:text-sm">
                  Multi-Tenant Teams
                </p>
              </div>
              <div>
                <p className="text-foreground text-2xl font-extrabold sm:text-3xl">
                  &lt; 50ms
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs font-medium sm:text-sm">
                  Slot Search Speed
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid Section */}
        <section
          id="features"
          className="container mx-auto max-w-6xl px-4 py-20 sm:px-6"
        >
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <div className="bg-primary/10 text-primary mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
              <span>Platform Capabilities</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Engineered for Multi-Tenant Excellence
            </h2>
            <p className="text-muted-foreground mt-3 text-sm sm:text-base">
              Every salon, studio, or enterprise client gets a fully isolated,
              robust booking engine with fine-grained controls.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="glass-card border-border/70 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <CardHeader>
                <div className="from-primary shadow-primary/20 mb-3 flex size-12 items-center justify-center rounded-xl bg-gradient-to-tr to-indigo-600 text-white shadow-md">
                  <Building2 className="size-6" />
                </div>
                <CardTitle className="text-xl">
                  Multi-Tenant Isolation
                </CardTitle>
                <CardDescription className="text-sm">
                  Unique tenant slugs, custom business timezones (e.g.
                  Asia/Colombo), and isolated customer records.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-muted-foreground text-xs leading-relaxed">
                Role-based access controls for Owners and Staff members with
                automated tenant filtering across all queries.
              </CardContent>
            </Card>

            <Card className="glass-card border-border/70 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <CardHeader>
                <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/20">
                  <Clock className="size-6" />
                </div>
                <CardTitle className="text-xl">
                  Staff Schedules & Buffers
                </CardTitle>
                <CardDescription className="text-sm">
                  Minutes-from-midnight availability, custom service durations,
                  buffer intervals, and blocked time-offs.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-muted-foreground text-xs leading-relaxed">
                Slot calculation accounts for staff shifts, existing bookings,
                and buffer times to eliminate double-booking.
              </CardContent>
            </Card>

            <Card className="glass-card border-border/70 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <CardHeader>
                <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20">
                  <ShieldCheck className="size-6" />
                </div>
                <CardTitle className="text-xl">
                  Production-Grade Security
                </CardTitle>
                <CardDescription className="text-sm">
                  Full Better Auth integration with encrypted password hashing,
                  session tokens, and cancellation tokens.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-muted-foreground text-xs leading-relaxed">
                Zero custom cryptography. Built on official standards with
                direct PostgreSQL pooling via Neon.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="border-border/50 bg-muted/20 border-t py-20"
        >
          <div className="container mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <div className="bg-primary/10 text-primary mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                <span>Simple 3-Step Setup</span>
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                From Sign Up to Active Bookings in Minutes
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              <div className="bg-card border-border/60 relative rounded-2xl border p-6 shadow-sm">
                <div className="bg-primary text-primary-foreground mb-4 flex size-8 items-center justify-center rounded-full text-sm font-bold">
                  1
                </div>
                <h3 className="mb-2 text-lg font-bold">Create Workspace</h3>
                <p className="text-muted-foreground text-sm">
                  Sign up, choose your business slug (e.g. sunrise-salon), and
                  set your primary operating timezone.
                </p>
              </div>

              <div className="bg-card border-border/60 relative rounded-2xl border p-6 shadow-sm">
                <div className="bg-primary text-primary-foreground mb-4 flex size-8 items-center justify-center rounded-full text-sm font-bold">
                  2
                </div>
                <h3 className="mb-2 text-lg font-bold">
                  Define Staff & Services
                </h3>
                <p className="text-muted-foreground text-sm">
                  Add staff members, set weekly working hours in minutes, and
                  configure services with prices and buffer times.
                </p>
              </div>

              <div className="bg-card border-border/60 relative rounded-2xl border p-6 shadow-sm">
                <div className="bg-primary text-primary-foreground mb-4 flex size-8 items-center justify-center rounded-full text-sm font-bold">
                  3
                </div>
                <h3 className="mb-2 text-lg font-bold">
                  Share & Accept Bookings
                </h3>
                <p className="text-muted-foreground text-sm">
                  Clients choose dates and slots in real-time. Automated
                  reminders and cancellation tokens handle the rest.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section
          id="testimonials"
          className="container mx-auto max-w-6xl px-4 py-20 sm:px-6"
        >
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Trusted by Salon Owners & Studios
            </h2>
          </div>

          <div className="glass-card border-border/80 relative mx-auto max-w-3xl overflow-hidden rounded-3xl border p-8 text-center shadow-2xl sm:p-12">
            <div className="mb-6 flex justify-center gap-1.5 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="size-5 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <p className="text-foreground/90 text-lg leading-relaxed font-medium italic sm:text-2xl">
              &ldquo;BookEase completely transformed how Sunrise Salon operates.
              Our staff schedules and client appointments are 100% synchronized,
              and we haven&apos;t had a single scheduling conflict since
              launch.&rdquo;
            </p>
            <div className="mt-6 flex flex-col items-center">
              <div className="from-primary flex size-12 items-center justify-center rounded-full bg-gradient-to-tr to-indigo-600 text-sm font-bold text-white shadow-md">
                EV
              </div>
              <p className="mt-2 text-base font-bold">Elena Vance</p>
              <p className="text-muted-foreground text-xs">
                Founder, Sunrise Salon (Asia/Colombo)
              </p>
            </div>
          </div>
        </section>

        {/* High-Impact CTA Banner */}
        <section className="container mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="from-primary via-primary/95 relative overflow-hidden rounded-3xl bg-gradient-to-br to-indigo-700 p-8 text-center text-white shadow-2xl sm:p-14">
            {/* Background Accent Circles */}
            <div className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full bg-purple-400/20 blur-2xl" />

            <div className="relative z-10 mx-auto max-w-2xl space-y-4">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to elevate your appointment scheduling?
              </h2>
              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                Join modern businesses managing multi-tenant booking with ease.
                Create your workspace now.
              </p>
              <div className="flex flex-col items-center justify-center gap-3.5 pt-4 sm:flex-row">
                <Link
                  href="/signup"
                  className="text-primary inline-flex h-12 w-full items-center justify-center rounded-xl bg-white px-8 text-base font-bold shadow-lg transition-all hover:scale-105 hover:bg-zinc-100 active:scale-100 sm:w-auto"
                >
                  Get Started Free
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl border-2 border-white/60 bg-white/10 px-8 text-base font-semibold text-white backdrop-blur-md transition-all hover:border-white hover:bg-white/20 active:scale-100 sm:w-auto"
                >
                  Log In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Black / Dark Modern Footer */}
      <footer className="border-t border-zinc-800 bg-zinc-950 py-12 text-zinc-400 sm:py-16">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6">
          <div className="border-zinc-850 grid grid-cols-1 gap-8 border-b pb-12 md:grid-cols-4">
            {/* Column 1: Brand & Tagline */}
            <div className="space-y-4 md:col-span-1">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="bg-primary flex size-8 items-center justify-center rounded-xl text-white shadow-md">
                  <Calendar className="size-4" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">
                  BookEase
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-zinc-400">
                High-performance multi-tenant appointment scheduling platform.
                Built for salons, studios, and distributed service teams.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-300">
                <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                <span>All Systems 100% Operational</span>
              </div>
            </div>

            {/* Column 2: Platform Features */}
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
                Platform
              </p>
              <ul className="space-y-2 text-xs">
                <li>
                  <a
                    href="#features"
                    className="transition-colors hover:text-white"
                  >
                    Multi-Tenant Isolation
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="transition-colors hover:text-white"
                  >
                    Staff Schedules & Buffers
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="transition-colors hover:text-white"
                  >
                    Conflict Prevention Engine
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="transition-colors hover:text-white"
                  >
                    Better Auth Security
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Solutions */}
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
                Solutions
              </p>
              <ul className="space-y-2 text-xs">
                <li className="text-zinc-400 transition-colors hover:text-white">
                  Salons & Spas
                </li>
                <li className="text-zinc-400 transition-colors hover:text-white">
                  Wellness & Therapy Clinics
                </li>
                <li className="text-zinc-400 transition-colors hover:text-white">
                  Fitness Studios & Trainers
                </li>
                <li className="text-zinc-400 transition-colors hover:text-white">
                  Consulting & Agencies
                </li>
              </ul>
            </div>

            {/* Column 4: Account & Access */}
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-zinc-200 uppercase">
                Get Started
              </p>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/signup"
                    className="hover:text-primary font-medium text-white transition-colors"
                  >
                    Create Free Workspace &rarr;
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="transition-colors hover:text-white"
                  >
                    Sign In to Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/onboarding"
                    className="transition-colors hover:text-white"
                  >
                    Onboarding Guide
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col items-center justify-between gap-4 pt-8 text-xs text-zinc-500 sm:flex-row">
            <p>
              &copy; 2026 BookEase Inc. Multi-Tenant Booking System. All rights
              reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                href="/login"
                className="transition-colors hover:text-zinc-300"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="transition-colors hover:text-zinc-300"
              >
                Sign up
              </Link>
              <span className="text-zinc-600">•</span>
              <span>Postgres on Neon</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
