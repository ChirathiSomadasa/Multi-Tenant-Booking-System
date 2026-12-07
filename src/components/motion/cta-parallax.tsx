"use client";

import * as React from "react";
import { usePrefersReducedMotion } from "@/components/motion/reveal";

interface CtaParallaxProps {
  background: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Applies a subtle vertical scroll parallax shift to the CTA background image
 * only while the panel is visible in the viewport.
 */
export function CtaParallax({ background, children }: CtaParallaxProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const bgRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  React.useEffect(() => {
    const container = containerRef.current;
    const bg = bgRef.current;
    if (!container || !bg) return;

    if (reducedMotion) {
      bg.style.transform = "";
      return;
    }

    let isInView = false;
    let rafId: number | null = null;

    function updateShift() {
      rafId = null;
      if (!container || !bg || !isInView) return;
      const rect = container.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      // Normalized progress [-1, 1] relative to viewport center -> subtle ±18px shift
      const normalized = Math.max(
        -1,
        Math.min(1, (viewportCenter - elementCenter) / window.innerHeight)
      );
      const shiftY = normalized * 18;
      bg.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
    }

    function onScroll() {
      if (!isInView || rafId !== null) return;
      rafId = window.requestAnimationFrame(updateShift);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView) {
          onScroll();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0 }
    );

    observer.observe(container);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-stone-950 p-8 text-center text-white shadow-2xl sm:p-16"
    >
      {/* Oversized Parallax Background Image Layer */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[10%] right-0 left-0 z-0 h-[120%] select-none motion-safe:will-change-transform"
      >
        {background}
      </div>

      {/* Same Dark Contrast Overlay + Vignette as Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/65 via-black/50 to-black/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.65)_100%)]"
      />

      {/* Slow Animated Botanical Glow */}
      <div
        aria-hidden="true"
        className="animate-cta-glow pointer-events-none absolute -top-24 left-1/2 z-10 size-96 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl"
      />

      {/* Foreground Content */}
      <div className="relative z-20">{children}</div>
    </div>
  );
}
