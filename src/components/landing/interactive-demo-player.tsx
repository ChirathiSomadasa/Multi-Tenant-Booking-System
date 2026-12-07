"use client";

import * as React from "react";
import { Calendar, Clock, CheckCircle2, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/components/motion/reveal";

const DEMO_STEPS = [
  {
    number: "01",
    title: "Choose a service",
    description:
      "Clients browse your live menu with transparent durations and prices—no account needed.",
  },
  {
    number: "02",
    title: "Pick an open time slot",
    description:
      "Only real, conflict-free times appear in your business's local timezone.",
  },
  {
    number: "03",
    title: "Confirmed in seconds",
    description:
      "Booking locks atomically and sends an instant receipt with a self-service cancel link.",
  },
] as const;

const STEP_INTERVAL_MS = 3000;

function subscribeVisibility(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

function getVisibilitySnapshot() {
  if (typeof document === "undefined") return false;
  return document.hidden;
}

function getVisibilityServerSnapshot() {
  return false;
}

export function InteractiveDemoPlayer() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [step, setStep] = React.useState(0);
  const [isInView, setIsInView] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);

  const reducedMotion = usePrefersReducedMotion();
  const isTabHidden = React.useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    getVisibilityServerSnapshot
  );

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isPaused =
    reducedMotion || !isInView || isHovered || isFocused || isTabHidden;

  React.useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % DEMO_STEPS.length);
    }, STEP_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Under prefers-reduced-motion, show the final confirmed state (step 2) statically
  const activeStep = reducedMotion ? 2 : step;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsFocused(false);
        }
      }}
      className="mt-14 grid items-center gap-12 lg:grid-cols-12 lg:gap-10"
    >
      {/* Left Side: Interactive Step List */}
      <div className="space-y-4 lg:col-span-6">
        {DEMO_STEPS.map((item, idx) => {
          const isActive = activeStep === idx;
          return (
            <button
              key={item.number}
              type="button"
              onClick={() => setStep(idx)}
              aria-current={isActive ? "step" : undefined}
              className={cn(
                "w-full rounded-3xl border p-6 text-left transition-all duration-300 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none",
                isActive
                  ? "border-emerald-400/40 bg-white/10 shadow-xl backdrop-blur-md"
                  : "border-white/10 bg-white/[0.03] opacity-70 hover:bg-white/[0.06] hover:opacity-100"
              )}
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition-colors",
                    isActive
                      ? "bg-emerald-500 text-stone-950"
                      : "border border-white/15 bg-white/5 text-stone-300"
                  )}
                >
                  {item.number}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-stone-300">
                    {item.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Side: Floating Phone Frame Mockup */}
      <div className="relative flex justify-center lg:col-span-6">
        {/* Soft Emerald Accent Glow Behind Phone */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/25 blur-3xl sm:size-96"
        />

        <div className="animate-demo-float relative w-full max-w-[340px]">
          <div className="rounded-[2.75rem] border border-white/15 bg-stone-900 p-3 shadow-2xl ring-1 ring-white/10">
            {/* Speaker / Notch */}
            <div className="mx-auto mb-3 flex h-5 w-28 items-center justify-center rounded-full bg-stone-950">
              <span className="h-1.5 w-10 rounded-full bg-stone-800" />
            </div>

            {/* Phone Screen Viewport */}
            <div className="relative h-[430px] overflow-hidden rounded-[2rem] border border-white/10 bg-stone-950 p-5">
              {/* Step 1: Choose Service */}
              <div
                aria-hidden={activeStep !== 0}
                className={cn(
                  "absolute inset-0 flex flex-col justify-between p-5 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                  activeStep === 0
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-3 opacity-0"
                )}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                    <Calendar className="size-3.5" />
                    <span>Step 1 of 3</span>
                  </div>
                  <div className="mt-2 text-lg font-bold text-white">
                    Select a service
                  </div>
                  <p className="mt-0.5 text-xs text-stone-400">
                    All durations include setup buffer
                  </p>

                  <div className="mt-5 space-y-2.5">
                    <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/10 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          Signature Session
                        </span>
                        <span className="font-mono text-xs font-bold text-emerald-300">
                          $45
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-stone-300">
                        45 min · Most popular
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-stone-200">
                          Express Visit
                        </span>
                        <span className="font-mono text-xs text-stone-400">
                          $25
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-stone-400">
                        25 min · Quick check-in
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-stone-200">
                          Full Consultation
                        </span>
                        <span className="font-mono text-xs text-stone-400">
                          $75
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-stone-400">
                        60 min · In-depth review
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-500 py-2.5 text-center text-xs font-bold text-stone-950">
                  Continue to times
                </div>
              </div>

              {/* Step 2: Pick Time Slot */}
              <div
                aria-hidden={activeStep !== 1}
                className={cn(
                  "absolute inset-0 flex flex-col justify-between p-5 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                  activeStep === 1
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-3 opacity-0"
                )}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                    <Clock className="size-3.5" />
                    <span>Step 2 of 3</span>
                  </div>
                  <div className="mt-2 text-lg font-bold text-white">
                    Pick a time
                  </div>
                  <p className="mt-0.5 text-xs text-stone-400">
                    Times shown in business local timezone
                  </p>

                  {/* Date Strip */}
                  <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                    {[
                      { day: "Thu", num: "14", selected: true },
                      { day: "Fri", num: "15", selected: false },
                      { day: "Sat", num: "16", selected: false },
                      { day: "Mon", num: "18", selected: false },
                    ].map((d) => (
                      <div
                        key={d.num}
                        className={cn(
                          "rounded-xl border py-2 text-xs",
                          d.selected
                            ? "border-emerald-400 bg-emerald-500/20 text-white"
                            : "border-white/10 bg-white/5 text-stone-400"
                        )}
                      >
                        <div className="text-[10px] uppercase">{d.day}</div>
                        <div className="mt-0.5 font-bold">{d.num}</div>
                      </div>
                    ))}
                  </div>

                  {/* Time Slots */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 font-mono text-xs">
                    {[
                      { time: "9:30 AM", selected: false },
                      { time: "10:15 AM", selected: true },
                      { time: "11:30 AM", selected: false },
                      { time: "1:45 PM", selected: false },
                      { time: "3:00 PM", selected: false },
                      { time: "4:15 PM", selected: false },
                    ].map((slot) => (
                      <div
                        key={slot.time}
                        className={cn(
                          "rounded-xl border py-2.5 text-center font-medium",
                          slot.selected
                            ? "border-emerald-400 bg-emerald-500 font-bold text-stone-950"
                            : "border-white/10 bg-white/5 text-stone-300"
                        )}
                      >
                        {slot.time}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-500 py-2.5 text-center text-xs font-bold text-stone-950">
                  Confirm 10:15 AM
                </div>
              </div>

              {/* Step 3: Confirmed with Self-Drawing SVG Checkmark */}
              <div
                aria-hidden={activeStep !== 2}
                className={cn(
                  "absolute inset-0 flex flex-col justify-between p-5 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
                  activeStep === 2
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-3 opacity-0"
                )}
              >
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <div className="flex size-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-emerald-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="size-8"
                    >
                      <path
                        key={activeStep === 2 ? "drawn" : "idle"}
                        pathLength={1}
                        d="M5 13l4 4L19 7"
                        className={
                          activeStep === 2 ? "animate-draw-check" : undefined
                        }
                      />
                    </svg>
                  </div>

                  <div className="mt-4 text-lg font-extrabold text-white">
                    You&apos;re booked
                  </div>
                  <p className="mt-1 text-xs text-stone-400">
                    Thursday, 10:15 AM · Signature Session
                  </p>

                  <div className="mt-6 w-full space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-xs">
                    <div className="flex items-center gap-2 text-emerald-300">
                      <CheckCircle2 className="size-3.5 shrink-0" />
                      <span>Time slot locked on calendar</span>
                    </div>
                    <div className="flex items-center gap-2 text-stone-300">
                      <Mail className="size-3.5 shrink-0 text-stone-400" />
                      <span>Confirmation &amp; cancel link emailed</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/5 py-2.5 text-center text-xs font-medium text-stone-300">
                  Reschedule or cancel anytime
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
