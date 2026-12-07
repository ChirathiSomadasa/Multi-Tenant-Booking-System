"use client";

import * as React from "react";
import { usePrefersReducedMotion } from "@/components/motion/reveal";

/**
 * Thin fixed scroll-progress indicator at the top of the viewport.
 * Animates solely via GPU transform (scaleX) in a requestAnimationFrame loop.
 */
export function ScrollProgress() {
  const barRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  React.useEffect(() => {
    const bar = barRef.current;
    if (!bar || reducedMotion) return;

    let rafId: number | null = null;

    function update() {
      rafId = null;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const progress =
        scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    function onScroll() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[3px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-300 will-change-transform"
      />
    </div>
  );
}
