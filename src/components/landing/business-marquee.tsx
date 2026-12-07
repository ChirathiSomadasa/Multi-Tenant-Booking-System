import * as React from "react";
import {
  Scissors,
  Sparkles,
  Stethoscope,
  GraduationCap,
  Palette,
  Dumbbell,
  Briefcase,
  HeartHandshake,
  Camera,
} from "lucide-react";

const BUSINESS_TYPES = [
  { label: "Salons", icon: Scissors },
  { label: "Barbers", icon: Sparkles },
  { label: "Clinics", icon: Stethoscope },
  { label: "Tutors", icon: GraduationCap },
  { label: "Studios", icon: Palette },
  { label: "Trainers", icon: Dumbbell },
  { label: "Consultants", icon: Briefcase },
  { label: "Therapists", icon: HeartHandshake },
  { label: "Photographers", icon: Camera },
];

export function BusinessMarquee() {
  return (
    <section
      aria-label="Supported local businesses"
      className="relative border-b border-stone-200/80 bg-[var(--background)] py-10 dark:border-white/10"
    >
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-5 text-center text-xs font-semibold tracking-widest text-stone-500 uppercase dark:text-stone-400">
          Crafted for every appointment-driven business
        </p>
      </div>

      <div className="landing-marquee-group landing-marquee-mask w-full overflow-hidden">
        <div className="landing-marquee-track flex w-max items-center gap-3.5 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:px-4">
          {BUSINESS_TYPES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-stone-200/90 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 shadow-xs transition-colors dark:border-white/10 dark:bg-stone-900/90 dark:text-stone-200"
              >
                <Icon
                  aria-hidden="true"
                  className="size-4 text-emerald-700 dark:text-emerald-400"
                />
                <span>{item.label}</span>
              </div>
            );
          })}

          {/* Duplicate sequence for seamless infinite loop (hidden when reduced motion or from AT) */}
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center gap-3.5 motion-reduce:hidden"
          >
            {BUSINESS_TYPES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={`dup-${item.label}`}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-stone-200/90 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 shadow-xs dark:border-white/10 dark:bg-stone-900/90 dark:text-stone-200"
                >
                  <Icon
                    aria-hidden="true"
                    className="size-4 text-emerald-700 dark:text-emerald-400"
                  />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
