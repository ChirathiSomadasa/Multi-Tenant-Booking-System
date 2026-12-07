"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Interactive card container with a mouse-following radial spotlight glow
 * driven via CSS variables (--spot-x, --spot-y) and a subtle lift on hover.
 * Automatically disables pointer tracking and lift under prefers-reduced-motion.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(16, 185, 129, 0.16)",
}: SpotlightCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      style={
        {
          "--spot-color": spotlightColor,
        } as React.CSSProperties
      }
      className={cn(
        "group relative overflow-hidden rounded-3xl transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
    >
      {/* Mouse-following radial glow overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
        style={{
          background:
            "radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot-color), transparent 70%)",
        }}
      />
      <div className="relative z-20 flex h-full flex-col">{children}</div>
    </div>
  );
}
