"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Lightweight IntersectionObserver-based scroll reveal (fade + translateY, runs once).
 * Animates only transform and opacity, and reveals immediately when prefers-reduced-motion is set.
 */
export function Reveal({ children, className, delayMs = 0 }: RevealProps) {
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
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, hasIntersected]);

  const visible = reducedMotion || hasIntersected;

  return (
    <div
      ref={ref}
      style={
        delayMs > 0 && !reducedMotion
          ? { transitionDelay: `${delayMs}ms` }
          : undefined
      }
      className={cn(
        "transition-[opacity,transform] duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0",
        className
      )}
    >
      {children}
    </div>
  );
}

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  staggerMs?: number;
  baseDelayMs?: number;
}

/**
 * Wraps child nodes in staggered reveal containers (default 80ms increment)
 * triggered once as the parent group enters the viewport.
 */
export function Stagger({
  children,
  className,
  staggerMs = 80,
  baseDelayMs = 0,
}: StaggerProps) {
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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, hasIntersected]);

  const visible = reducedMotion || hasIntersected;
  const items = React.Children.toArray(children);

  return (
    <div ref={ref} className={className}>
      {items.map((child, index) => (
        <div
          key={index}
          style={
            !reducedMotion
              ? { transitionDelay: `${baseDelayMs + index * staggerMs}ms` }
              : undefined
          }
          className={cn(
            "transition-[opacity,transform] duration-600 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
            visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
          )}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
