"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/components/motion/reveal";

interface TimelineSectionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Observes when the timeline enters the viewport and draws the connecting
 * line smoothly along X (desktop) or Y (mobile) using GPU transform only.
 */
export function TimelineObserver({
  children,
  className,
}: TimelineSectionProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [hasIntersected, setHasIntersected] = React.useState(false);
  const reducedMotion = usePrefersReducedMotion();

  React.useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion || hasIntersected) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasIntersected(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, hasIntersected]);

  const drawn = reducedMotion || hasIntersected;

  return (
    <div
      ref={ref}
      data-drawn={drawn ? "true" : "false"}
      className={cn("relative", className)}
    >
      {/* Desktop horizontal connecting line that draws left-to-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-9 right-[16%] left-[16%] hidden h-px overflow-hidden md:block"
      >
        <div className="h-full w-full bg-stone-200 dark:bg-white/10" />
        <div
          className={cn(
            "absolute inset-0 origin-left bg-gradient-to-r from-emerald-600/80 via-teal-500/80 to-emerald-500/80 transition-transform duration-1000 ease-out motion-reduce:scale-x-100 motion-reduce:transition-none",
            drawn ? "scale-x-100" : "scale-x-0"
          )}
        />
      </div>

      {/* Mobile vertical connecting line that draws top-to-bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-8 bottom-8 left-5 w-px overflow-hidden md:hidden"
      >
        <div className="h-full w-full bg-stone-200 dark:bg-white/10" />
        <div
          className={cn(
            "absolute inset-0 origin-top bg-gradient-to-b from-emerald-600/80 via-teal-500/80 to-emerald-500/80 transition-transform duration-1000 ease-out motion-reduce:scale-y-100 motion-reduce:transition-none",
            drawn ? "scale-y-100" : "scale-y-0"
          )}
        />
      </div>

      {children}
    </div>
  );
}
