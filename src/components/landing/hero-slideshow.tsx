"use client";

import * as React from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { HeroCtaButtons } from "@/components/auth/hero-cta-buttons";
import { cn } from "@/lib/utils";

export interface HeroSlide {
  src: string;
  label: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  { src: "/hero/hero-1.webp", label: "Salons" },
  { src: "/hero/hero-2.webp", label: "Barbers" },
  { src: "/hero/hero-3.webp", label: "Clinics" },
  { src: "/hero/hero-4.webp", label: "Studios" },
];

const AUTOPLAY_INTERVAL = 6000; // 6 seconds per slide

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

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

export function HeroSlideshow({ slides = HERO_SLIDES }: { slides?: HeroSlide[] }) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isControlsFocused, setIsControlsFocused] = React.useState(false);

  const touchStartXRef = React.useRef<number | null>(null);

  // Subscribe to prefers-reduced-motion and tab visibility without triggering setState in effects
  const prefersReducedMotion = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const isTabHidden = React.useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    getVisibilityServerSnapshot
  );

  const isPaused =
    isHovered || isControlsFocused || isTabHidden || prefersReducedMotion;

  const totalSlides = slides.length;

  const nextSlide = React.useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = React.useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = React.useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  // Autoplay timer
  React.useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, AUTOPLAY_INTERVAL);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide, currentIndex]);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key === "ArrowRight") {
        nextSlide();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevSlide, nextSlide]);

  // Basic touch swipe handlers
  function handleTouchStart(e: React.TouchEvent) {
    touchStartXRef.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartXRef.current;

    // Minimum swipe threshold of 45px
    if (diff > 45) {
      prevSlide();
    } else if (diff < -45) {
      nextSlide();
    }
    touchStartXRef.current = null;
  }

  const currentSlide = slides[currentIndex] || slides[0];

  return (
    <section
      aria-label="Welcome to BookEase"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-neutral-950 text-white"
    >
      {/* ------------------------------------------------------------- */}
      {/* 1. BACKGROUND SLIDESHOW IMAGES */}
      {/* ------------------------------------------------------------- */}
      <div className="absolute inset-0 z-0 select-none overflow-hidden bg-neutral-950">
        {slides.map((slide, index) => {
          const isActive = index === currentIndex;

          return (
            <div
              key={slide.src}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0 h-full w-full",
                prefersReducedMotion
                  ? isActive
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                  : cn(
                      "transition-opacity duration-[1200ms] ease-in-out",
                      isActive
                        ? "opacity-100"
                        : "opacity-0 pointer-events-none"
                    )
              )}
            >
              <div
                className={cn(
                  "relative h-full w-full",
                  isActive && !prefersReducedMotion && "animate-ken-burns"
                )}
              >
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="100vw"
                  priority={index === 0}
                  className="object-cover object-center"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. LAYERED DARK OVERLAY & SOFT VIGNETTE */}
      {/* ------------------------------------------------------------- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-black/45 to-black/75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.65)_100%)]"
      />

      {/* ------------------------------------------------------------- */}
      {/* 3. HERO CONTENT */}
      {/* ------------------------------------------------------------- */}
      <div className="container relative z-20 mx-auto flex max-w-6xl flex-1 flex-col justify-center px-4 pt-24 pb-20 sm:px-6 sm:pt-28 sm:pb-24">
        <div className="flex max-w-3xl flex-col items-center text-center lg:items-start lg:text-left">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-700">
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Booking for local businesses</span>
          </div>

          {/* H1 Headline */}
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl text-white leading-[1.08] drop-shadow-md animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            Let customers book you{" "}
            <span className="bg-gradient-to-r from-white via-indigo-200 to-sky-300 bg-clip-text text-transparent">
              in seconds
            </span>
          </h1>

          {/* Dynamic "Built for [Label]" Line */}
          <div className="mt-4 flex items-center gap-2 text-lg sm:text-xl font-medium text-white/90 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            <span className="text-white/70">Built for</span>
            <div className="relative inline-flex h-8 items-center overflow-hidden">
              <span
                key={currentSlide.label}
                className="inline-block rounded-md bg-white/15 px-2.5 py-0.5 text-base sm:text-lg font-bold text-white shadow-sm backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-500"
              >
                {currentSlide.label}
              </span>
            </div>
            <span className="text-white/60">& independent pros</span>
          </div>

          {/* Subheading */}
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg lg:text-xl font-normal drop-shadow animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            Create your workspace, set your weekly hours, and give clients a clean,
            fast booking page that runs 24/7 without scheduling conflicts.
          </p>

          {/* CTA Buttons Island */}
          <div className="mt-8 w-full animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400">
            <HeroCtaButtons align="left" variant="hero" />
          </div>

          {/* Trust Reassurance Copy */}
          <p className="mt-4 text-xs sm:text-sm font-medium text-white/70 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
            Free to start · No card needed · Set up in 2 minutes
          </p>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 4. SLIDESHOW NAVIGATION CONTROLS */}
      {/* ------------------------------------------------------------- */}
      <div
        onFocus={() => setIsControlsFocused(true)}
        onBlur={() => setIsControlsFocused(false)}
        className="container relative z-20 mx-auto flex max-w-6xl items-center justify-between px-4 pb-8 sm:px-6"
      >
        {/* Slide Counter & Dots */}
        <div className="flex items-center gap-3">
          <div
            role="tablist"
            aria-label="Slides"
            className="flex items-center gap-2 rounded-full border border-white/20 bg-black/40 p-1.5 backdrop-blur-md"
          >
            {slides.map((slide, index) => {
              const isActive = index === currentIndex;

              return (
                <button
                  key={slide.src}
                  type="button"
                  role="tab"
                  onClick={() => goToSlide(index)}
                  aria-label={`Go to slide ${index + 1}: ${slide.label}`}
                  aria-selected={isActive}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative h-2.5 rounded-full overflow-hidden transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                    isActive ? "w-10 bg-white/30" : "w-2.5 bg-white/40 hover:bg-white/70"
                  )}
                >
                  {isActive && (
                    <span
                      key={currentIndex}
                      className={cn(
                        "absolute inset-y-0 left-0 bg-white rounded-full",
                        !prefersReducedMotion && "animate-dot-progress"
                      )}
                      style={{
                        animationDuration: `${AUTOPLAY_INTERVAL}ms`,
                        animationPlayState: isPaused ? "paused" : "running",
                        width: prefersReducedMotion ? "100%" : undefined,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <span className="hidden text-xs font-medium text-white/70 sm:inline-block">
            {currentIndex + 1} / {totalSlides}
          </span>
        </div>

        {/* Previous / Next Arrow Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/90 transition-all hover:bg-white/20 hover:text-white backdrop-blur-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/90 transition-all hover:bg-white/20 hover:text-white backdrop-blur-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 5. ANIMATED SCROLL-DOWN CHEVRON */}
      {/* ------------------------------------------------------------- */}
      <a
        href="#features"
        aria-label="Scroll down to features"
        className="group absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-0.5 text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md p-1"
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70 group-hover:opacity-100 transition-opacity">
          Scroll
        </span>
        <ChevronDown className="size-4 animate-bounce" />
      </a>
    </section>
  );
}
