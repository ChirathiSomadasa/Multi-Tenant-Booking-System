"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface HeroCtaButtonsProps {
  className?: string;
  align?: "center" | "left";
  variant?: "hero" | "default";
}

export function HeroCtaButtons({
  className,
  align = "center",
  variant = "default",
}: HeroCtaButtonsProps = {}) {
  const { data: session, isPending } = useSession();

  const alignmentClasses =
    align === "left"
      ? "items-center sm:items-start justify-center sm:justify-start"
      : "items-center justify-center";

  const isHero = variant === "hero";

  if (isPending) {
    return (
      <div
        className={cn(
          "flex w-full max-w-md flex-col gap-3.5 pt-2 sm:flex-row",
          alignmentClasses,
          className
        )}
      >
        <div
          className={cn(
            "h-12 w-full sm:w-48 animate-pulse rounded-xl",
            isHero ? "bg-white/10" : "bg-muted/50"
          )}
        />
        <div
          className={cn(
            "h-12 w-full sm:w-48 animate-pulse rounded-xl",
            isHero ? "bg-white/10" : "bg-muted/50"
          )}
        />
      </div>
    );
  }

  if (session?.user) {
    return (
      <div
        className={cn(
          "flex w-full max-w-md flex-col gap-3.5 pt-2 sm:flex-row",
          alignmentClasses,
          className
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ size: "lg" }),
            isHero
              ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/30 h-12 w-full gap-2 rounded-xl px-7 text-base font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
              : "shadow-primary/25 hover:shadow-primary/35 h-12 w-full gap-2 rounded-xl px-7 text-base font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
          )}
        >
          <LayoutDashboard className="size-5" />
          <span>Go to Dashboard</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full max-w-md flex-col gap-3.5 pt-2 sm:flex-row",
        alignmentClasses,
        className
      )}
    >
      <Link
        href="/signup"
        className={cn(
          buttonVariants({ size: "lg" }),
          isHero
            ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/30 h-12 w-full gap-2 rounded-xl px-7 text-base font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
            : "shadow-primary/25 hover:shadow-primary/35 h-12 w-full gap-2 rounded-xl px-7 text-base font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
        )}
      >
        <span>Create Free Workspace</span>
        <ArrowRight className="size-4" />
      </Link>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          isHero
            ? "border-white bg-white text-neutral-900 hover:bg-neutral-100 hover:text-neutral-950 h-12 w-full rounded-xl px-7 text-base font-semibold shadow-md transition-all sm:w-auto"
            : "bg-background/60 hover:bg-muted/80 h-12 w-full rounded-xl px-7 text-base font-semibold backdrop-blur sm:w-auto"
        )}
      >
        Sign In to Dashboard
      </Link>
    </div>
  );
}
