import * as React from "react";
import Link from "next/link";
import {
  Globe,
  Clock,
  ShieldCheck,
  Mail,
  Smartphone,
  Sparkles,
  Check,
  Lock,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";

const WEEK_HOURS = [
  { day: "Mon", width: "75%", active: true },
  { day: "Tue", width: "85%", active: true },
  { day: "Wed", width: "85%", active: true },
  { day: "Thu", width: "85%", active: true },
  { day: "Fri", width: "68%", active: true },
  { day: "Sat", width: "45%", active: true },
  { day: "Sun", width: "16%", active: false },
];

export function FeaturesBento() {
  return (
    <section id="features" className="scroll-mt-24 py-24 sm:py-32">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/15 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              <Sparkles className="size-3.5" />
              <span>Everything included</span>
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-stone-950 sm:text-5xl lg:text-6xl dark:text-stone-50">
              Built for teams that live by the{" "}
              <em className="font-serif-accent font-normal text-emerald-700 italic dark:text-emerald-400">
                calendar
              </em>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-lg dark:text-stone-400">
              Every detail of your scheduling flow designed so clients book in
              seconds and your week stays effortlessly organized.
            </p>
          </div>
        </Reveal>

        {/* Asymmetric 6-Tile Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Tile 1 (Large): Your own booking page (Light Warm Tile) */}
          <Reveal className="sm:col-span-2" delayMs={0}>
            <SpotlightCard
              spotlightColor="rgba(4, 120, 87, 0.1)"
              className="h-full border border-stone-200/80 bg-white p-7 shadow-sm sm:p-8 dark:border-white/10 dark:bg-stone-900"
            >
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
                <div className="max-w-xs space-y-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Globe className="size-5" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-stone-950 dark:text-stone-50">
                    Your own booking page
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    Share one clean link everywhere. Clients pick a service and
                    lock in a time without creating an account.
                  </p>
                </div>

                {/* Mini Browser Mockup (Tailwind-only) */}
                <div className="flex-1 rounded-2xl border border-stone-200 bg-stone-50/90 p-3 shadow-inner dark:border-white/10 dark:bg-stone-950/70">
                  <div className="flex items-center gap-2 rounded-xl border border-stone-200/80 bg-white px-3 py-2 text-xs shadow-2xs dark:border-white/10 dark:bg-stone-900">
                    <span className="flex items-center gap-1">
                      <span className="size-2 rounded-full bg-stone-300 dark:bg-stone-700" />
                      <span className="size-2 rounded-full bg-stone-300 dark:bg-stone-700" />
                      <span className="size-2 rounded-full bg-stone-300 dark:bg-stone-700" />
                    </span>
                    <div className="ml-2 flex flex-1 items-center gap-1.5 rounded-md bg-stone-100 px-2.5 py-1 font-mono text-[11px] text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                      <Lock className="size-3 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      <span className="truncate">/b/your-business</span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-emerald-700/20 bg-white p-3 dark:border-emerald-400/25 dark:bg-stone-900">
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                          Consultation Session
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400">
                          45 min · Online or in person
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-semibold text-white dark:bg-emerald-500 dark:text-stone-950">
                        Select
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-white/70 p-3 dark:border-white/10 dark:bg-stone-900/50">
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                          Follow-Up Appointment
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400">
                          30 min · Instant confirmation
                        </div>
                      </div>
                      <span className="rounded-full border border-stone-200 px-3 py-1 text-[11px] font-medium text-stone-600 dark:border-white/10 dark:text-stone-400">
                        Select
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Tile 2: Smart availability (Dark Tile) */}
          <Reveal delayMs={80}>
            <SpotlightCard
              spotlightColor="rgba(52, 211, 153, 0.16)"
              className="h-full border border-white/10 bg-stone-950 p-7 text-stone-50 shadow-lg sm:p-8 dark:bg-stone-900"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-emerald-400">
                    <Clock className="size-5" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-white">
                    Smart availability
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-400">
                    Set weekly working hours, breaks, and buffer times per
                    service—synced cleanly to your local timezone.
                  </p>
                </div>

                {/* Mini Week-Hours Bar Graphic */}
                <div className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  {WEEK_HOURS.map((row) => (
                    <div key={row.day} className="flex items-center gap-3 text-[11px]">
                      <span className="w-7 font-mono text-stone-400">
                        {row.day}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          style={{ width: row.width }}
                          className={
                            row.active
                              ? "h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                              : "h-full rounded-full bg-stone-700"
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Tile 3: No double bookings (Dark Tile) */}
          <Reveal delayMs={160}>
            <SpotlightCard
              spotlightColor="rgba(52, 211, 153, 0.16)"
              className="h-full border border-white/10 bg-stone-950 p-7 text-stone-50 shadow-lg sm:p-8 dark:bg-stone-900"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-emerald-400">
                    <ShieldCheck className="size-5" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-white">
                    No double bookings
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-400">
                    Database-level conflict protection locks every booked slot
                    atomically—even if two clients tap confirm at once.
                  </p>
                </div>

                {/* Stacked Time Blocks (with crossed-out conflict) */}
                <div className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
                  <div className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs">
                    <span className="font-mono font-semibold text-emerald-200">
                      10:00 AM
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                      <Check className="size-3.5" /> Confirmed
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs">
                    <span className="font-mono text-stone-400 line-through">
                      10:00 AM
                    </span>
                    <span className="font-medium text-rose-300">
                      Overlap blocked
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                    <span className="font-mono text-stone-300">11:00 AM</span>
                    <span className="text-stone-400">Available</span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Tile 4 (Large): Email confirmations (Light Warm Tile) */}
          <Reveal className="sm:col-span-2" delayMs={240}>
            <SpotlightCard
              spotlightColor="rgba(4, 120, 87, 0.1)"
              className="h-full border border-stone-200/80 bg-white p-7 shadow-sm sm:p-8 dark:border-white/10 dark:bg-stone-900"
            >
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
                <div className="max-w-xs space-y-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Mail className="size-5" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-stone-950 dark:text-stone-50">
                    Email confirmations
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    Every booking triggers an instant confirmation in the
                    business&apos;s local timezone with a private self-service
                    cancel link.
                  </p>
                </div>

                {/* Email Card Mockup */}
                <div className="flex-1 rounded-2xl border border-stone-200 bg-stone-50/90 p-4 shadow-inner dark:border-white/10 dark:bg-stone-950/70">
                  <div className="rounded-xl border border-stone-200/90 bg-white p-4 shadow-2xs dark:border-white/10 dark:bg-stone-900">
                    <div className="flex items-center justify-between border-b border-stone-100 pb-3 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950">
                          <Calendar className="size-3.5" />
                        </span>
                        <div>
                          <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                            Booking Confirmed
                          </div>
                          <div className="text-[11px] text-stone-500 dark:text-stone-400">
                            Sent automatically
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                        Receipt
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-xs text-stone-600 dark:text-stone-400">
                      <div className="flex justify-between">
                        <span>When</span>
                        <span className="font-medium text-stone-900 dark:text-stone-100">
                          Thu · 2:00 PM (Local)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Manage</span>
                        <span className="font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-2 dark:text-emerald-400">
                          Cancel up to 2h prior
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Tile 5: Works on any device (Light Warm Tile) */}
          <Reveal delayMs={320}>
            <SpotlightCard
              spotlightColor="rgba(4, 120, 87, 0.1)"
              className="h-full border border-stone-200/80 bg-white p-7 shadow-sm sm:p-8 dark:border-white/10 dark:bg-stone-900"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Smartphone className="size-5" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-stone-950 dark:text-stone-50">
                    Works on any device
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    Designed mobile-first so customers tap a slot effortlessly
                    from social bios, SMS, or desktop.
                  </p>
                </div>

                {/* Minimal Phone Outline Mockup */}
                <div className="mx-auto w-44 rounded-t-3xl border-x-2 border-t-2 border-stone-300 bg-stone-50 px-3 pt-3 pb-4 dark:border-white/20 dark:bg-stone-950/70">
                  <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-stone-300 dark:bg-white/20" />
                  <div className="grid grid-cols-2 gap-1.5 text-center font-mono text-[10px]">
                    <span className="rounded-lg border border-stone-200 bg-white py-1.5 text-stone-700 dark:border-white/10 dark:bg-stone-900 dark:text-stone-300">
                      9:00 AM
                    </span>
                    <span className="rounded-lg bg-emerald-700 py-1.5 font-semibold text-white dark:bg-emerald-500 dark:text-stone-950">
                      10:30 AM
                    </span>
                    <span className="rounded-lg border border-stone-200 bg-white py-1.5 text-stone-700 dark:border-white/10 dark:bg-stone-900 dark:text-stone-300">
                      1:00 PM
                    </span>
                    <span className="rounded-lg border border-stone-200 bg-white py-1.5 text-stone-700 dark:border-white/10 dark:bg-stone-900 dark:text-stone-300">
                      3:15 PM
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Tile 6 (Large): Free to start (Dark Botanical Emerald Accent Tile) */}
          <Reveal className="sm:col-span-2" delayMs={400}>
            <SpotlightCard
              spotlightColor="rgba(52, 211, 153, 0.2)"
              className="h-full border border-emerald-500/20 bg-gradient-to-br from-stone-950 via-stone-900 to-emerald-950 p-7 text-white shadow-lg sm:p-8"
            >
              <div className="flex h-full flex-col justify-between gap-8 md:flex-row md:items-center">
                <div className="max-w-md space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    No credit card needed
                  </span>
                  <h3 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Free to start
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-300 sm:text-base">
                    Launch your public booking workspace today—configure
                    services, set your schedule, and start taking appointments
                    right away.
                  </p>
                  <div className="pt-1">
                    <Link
                      href="/signup"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-stone-950 shadow-md transition-all hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                    >
                      <span>Create Free Workspace</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </div>

                <ul className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-stone-200 backdrop-blur-md">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-emerald-400" />
                    <span>Dedicated /b/[your-slug] page</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-emerald-400" />
                    <span>Instant booking &amp; cancel emails</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 shrink-0 text-emerald-400" />
                    <span>Live appointments dashboard</span>
                  </li>
                </ul>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
