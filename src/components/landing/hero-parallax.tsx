"use client";

import * as React from "react";

interface HeroParallaxProps {
  background: React.ReactNode;
  children: React.ReactNode;
  bottomSlot?: React.ReactNode;
}

const MAX_MOUSE_SHIFT_PX = 12;

/**
 * Handles GPU-accelerated scroll parallax (rAF + IntersectionObserver),
 * desktop fine-pointer mouse parallax, and layered accent glows while
 * respecting prefers-reduced-motion.
 */
export function HeroParallax({
  background,
  children,
  bottomSlot,
}: HeroParallaxProps) {
  const sectionRef = React.useRef<HTMLElement>(null);
  const bgLayerRef = React.useRef<HTMLDivElement>(null);
  const glow1Ref = React.useRef<HTMLDivElement>(null);
  const glow2Ref = React.useRef<HTMLDivElement>(null);
  const textLayerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const finePointerQuery = window.matchMedia("(pointer: fine)");

    let isInView = true;
    let rafId: number | null = null;
    let targetScrollY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    function resetTransforms() {
      if (bgLayerRef.current) bgLayerRef.current.style.transform = "";
      if (glow1Ref.current) glow1Ref.current.style.transform = "";
      if (glow2Ref.current) glow2Ref.current.style.transform = "";
      if (textLayerRef.current) textLayerRef.current.style.transform = "";
      targetScrollY = 0;
      targetMouseX = 0;
      targetMouseY = 0;
      currentMouseX = 0;
      currentMouseY = 0;
    }

    function updateScrollTarget() {
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const maxScroll = section.offsetHeight || window.innerHeight;
      targetScrollY = Math.max(0, Math.min(-rect.top, maxScroll));
    }

    function applyTransforms() {
      rafId = null;
      if (reducedMotionQuery.matches) {
        resetTransforms();
        return;
      }

      // Smoothly ease toward pointer target
      currentMouseX += (targetMouseX - currentMouseX) * 0.08;
      currentMouseY += (targetMouseY - currentMouseY) * 0.08;

      if (Math.abs(targetMouseX - currentMouseX) <= 0.03) {
        currentMouseX = targetMouseX;
      }
      if (Math.abs(targetMouseY - currentMouseY) <= 0.03) {
        currentMouseY = targetMouseY;
      }

      if (bgLayerRef.current) {
        const bgY = targetScrollY * 0.35 + currentMouseY;
        bgLayerRef.current.style.transform = `translate3d(${currentMouseX.toFixed(2)}px, ${bgY.toFixed(2)}px, 0)`;
      }

      if (glow1Ref.current) {
        const g1X = currentMouseX * 1.8;
        const g1Y = targetScrollY * 0.25 + currentMouseY * 1.8;
        glow1Ref.current.style.transform = `translate3d(${g1X.toFixed(2)}px, ${g1Y.toFixed(2)}px, 0)`;
      }

      if (glow2Ref.current) {
        const g2X = -currentMouseX * 1.4;
        const g2Y = targetScrollY * 0.18 - currentMouseY * 1.4;
        glow2Ref.current.style.transform = `translate3d(${g2X.toFixed(2)}px, ${g2Y.toFixed(2)}px, 0)`;
      }

      if (textLayerRef.current) {
        const textY = targetScrollY * 0.14;
        textLayerRef.current.style.transform = `translate3d(0, ${textY.toFixed(2)}px, 0)`;
      }

      const stillEasing =
        currentMouseX !== targetMouseX || currentMouseY !== targetMouseY;
      if (isInView && stillEasing) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    }

    function scheduleFrame() {
      if (reducedMotionQuery.matches || !isInView || rafId !== null) return;
      rafId = window.requestAnimationFrame(applyTransforms);
    }

    function handleScroll() {
      if (reducedMotionQuery.matches || !isInView) return;
      updateScrollTarget();
      scheduleFrame();
    }

    function handleMouseMove(e: MouseEvent) {
      if (
        reducedMotionQuery.matches ||
        !finePointerQuery.matches ||
        !isInView ||
        !section
      ) {
        return;
      }
      const rect = section.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const normX = (e.clientX - rect.left) / rect.width - 0.5;
      const normY = (e.clientY - rect.top) / rect.height - 0.5;

      // Shift opposite to the pointer up to MAX_MOUSE_SHIFT_PX
      targetMouseX = -normX * 2 * MAX_MOUSE_SHIFT_PX;
      targetMouseY = -normY * 2 * MAX_MOUSE_SHIFT_PX;
      scheduleFrame();
    }

    function handleMouseLeave() {
      if (reducedMotionQuery.matches) return;
      targetMouseX = 0;
      targetMouseY = 0;
      scheduleFrame();
    }

    function handleReducedMotionChange() {
      if (reducedMotionQuery.matches) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        resetTransforms();
      } else {
        updateScrollTarget();
        scheduleFrame();
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        if (isInView && !reducedMotionQuery.matches) {
          updateScrollTarget();
          scheduleFrame();
        } else if (!isInView && rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0 }
    );

    observer.observe(section);

    if (!reducedMotionQuery.matches) {
      updateScrollTarget();
      scheduleFrame();
    } else {
      resetTransforms();
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    section.addEventListener("mousemove", handleMouseMove, { passive: true });
    section.addEventListener("mouseleave", handleMouseLeave, { passive: true });
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      section.removeEventListener("mousemove", handleMouseMove);
      section.removeEventListener("mouseleave", handleMouseLeave);
      reducedMotionQuery.removeEventListener(
        "change",
        handleReducedMotionChange
      );
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Welcome to BookEase"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-neutral-950 text-white"
    >
      {/* Parallax Image Layer (120% height + 1.15->1.2 CSS zoom so edges never show) */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-[10%] right-0 left-0 z-0 h-[120%] overflow-hidden bg-neutral-950 select-none motion-safe:will-change-transform"
      >
        <div className="animate-hero-zoom relative h-full w-full motion-reduce:animate-none">
          {background}
        </div>
      </div>

      {/* Layered Dark Gradient Overlay + Radial Vignette for Contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-black/45 to-black/75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.65)_100%)]"
      />

      {/* Soft Blurred Accent Glows Moving at Distinct Speeds (Hidden on Reduced Motion Movement) */}
      <div
        ref={glow1Ref}
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 z-10 size-96 rounded-full bg-amber-300/15 blur-3xl motion-safe:will-change-transform"
      />
      <div
        ref={glow2Ref}
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-10 z-10 size-[28rem] rounded-full bg-emerald-400/15 blur-3xl motion-safe:will-change-transform"
      />

      {/* Hero Foreground Content Layer */}
      <div
        ref={textLayerRef}
        className="relative z-20 flex flex-1 flex-col justify-center motion-safe:will-change-transform"
      >
        {children}
      </div>

      {/* Scroll-Down Indicator */}
      {bottomSlot}
    </section>
  );
}
