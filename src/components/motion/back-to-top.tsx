"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/components/motion/reveal";

const SHOW_AFTER_PX = 600;

/**
 * Floating Back-to-Top button that fades in after scrolling past 600px.
 */
export function BackToTop() {
  const [visible, setVisible] = React.useState(false);
  const reducedMotion = usePrefersReducedMotion();

  React.useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY > SHOW_AFTER_PX);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        "fixed right-5 bottom-6 z-40 flex size-11 items-center justify-center rounded-full border border-stone-300/80 bg-white/90 text-stone-900 shadow-lg backdrop-blur-md transition-[opacity,transform,background-color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-emerald-700 hover:text-white active:scale-95 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none dark:border-white/15 dark:bg-stone-900/90 dark:text-stone-100 dark:hover:bg-emerald-500 dark:hover:text-stone-950",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      )}
    >
      <ArrowUp className="size-4.5" />
    </button>
  );
}
