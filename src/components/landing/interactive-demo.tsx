import * as React from "react";
import { Reveal } from "@/components/motion/reveal";
import { InteractiveDemoPlayer } from "@/components/landing/interactive-demo-player";

export function InteractiveDemo() {
  return (
    <section
      id="demo"
      className="relative scroll-mt-24 overflow-hidden bg-stone-950 py-24 text-stone-50 sm:py-32"
    >
      {/* Subtle top/bottom ambient hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />

      <div className="container relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              See it in action
            </span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              From tap to{" "}
              <em className="font-serif-accent font-normal text-emerald-400 italic">
                confirmed
              </em>{" "}
              in seconds
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-400 sm:text-lg">
              A calm, zero-friction booking experience that turns visitors into
              confirmed appointments without phone tag.
            </p>
          </div>
        </Reveal>

        <InteractiveDemoPlayer />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
    </section>
  );
}
