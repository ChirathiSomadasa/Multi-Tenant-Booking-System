import * as React from "react";
import { Layers, Clock, Share2 } from "lucide-react";
import { Reveal, Stagger } from "@/components/motion/reveal";
import { TimelineObserver } from "@/components/motion/timeline-line";

const STEPS = [
  {
    numeral: "01",
    title: "Create your workspace",
    description:
      "Sign up with Google or email, name your business, claim your /b/[slug] link, and choose your timezone.",
    icon: Layers,
  },
  {
    numeral: "02",
    title: "Add services & hours",
    description:
      "List what you offer with durations, prices, and buffer times, then set your weekly working hours.",
    icon: Clock,
  },
  {
    numeral: "03",
    title: "Share your link",
    description:
      "Drop your booking page in your social bio, website, or messages and receive conflict-free bookings 24/7.",
    icon: Share2,
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-24 sm:py-32">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-emerald-700/15 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              How it works
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-stone-950 sm:text-5xl lg:text-6xl dark:text-stone-50">
              Up and running in three{" "}
              <em className="font-serif-accent font-normal text-emerald-700 italic dark:text-emerald-400">
                simple
              </em>{" "}
              steps
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-600 sm:text-lg dark:text-stone-400">
              Go from zero to a live, conflict-proof booking page in just a few
              minutes.
            </p>
          </div>
        </Reveal>

        <TimelineObserver className="mt-16">
          <Stagger
            staggerMs={120}
            className="grid grid-cols-1 gap-8 md:grid-cols-3"
          >
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.numeral}
                  className="group relative pl-14 md:pl-0"
                >
                  {/* Step Node Marker */}
                  <div className="absolute top-3 left-0 flex size-10 items-center justify-center rounded-full border border-emerald-700/25 bg-white text-emerald-700 shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-0.5 md:static md:mx-auto md:mb-6 md:size-18 md:rounded-2xl dark:border-emerald-400/30 dark:bg-stone-900 dark:text-emerald-400 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                    <Icon className="size-4 md:size-6" />
                  </div>

                  {/* Step Card */}
                  <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-sm transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.015] hover:border-[#047857]/35 hover:shadow-lg dark:border-white/10 dark:bg-stone-900 dark:hover:border-emerald-400/35 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100">
                    {/* Top Green Accent Strip */}
                    <div
                      aria-hidden="true"
                      className="h-2 w-full bg-[#047857] dark:bg-emerald-500"
                    />
                    <div className="p-7">
                      <div
                        aria-hidden="true"
                        className="landing-numeral-outline text-5xl leading-none font-extrabold tracking-tight text-stone-400/80 select-none sm:text-6xl dark:text-stone-600"
                      >
                        {step.numeral}
                      </div>
                      <h3 className="mt-4 text-xl font-bold tracking-tight text-stone-950 dark:text-stone-50">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </Stagger>
        </TimelineObserver>
      </div>
    </section>
  );
}
