"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface HeroCtaButtonsProps {
  className?: string;
  align?: "center" | "left";
}

export function HeroCtaButtons({ className, align = "center" }: HeroCtaButtonsProps = {}) {
  const { data: session, isPending } = useSession();

  const alignmentClasses =
    align === "left"
      ? "items-center sm:items-start justify-center sm:justify-start"
      : "items-center justify-center";

  if (isPending) {
    return (
      <div
        className={cn(
          "flex w-full max-w-md flex-col gap-3.5 pt-2 sm:flex-row",
          alignmentClasses,
          className
        )}
      >
        <div className="bg-muted/50 h-12 w-full sm:w-48 animate-pulse rounded-xl" />
        <div className="bg-muted/50 h-12 w-full sm:w-48 animate-pulse rounded-xl" />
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
            "shadow-primary/25 hover:shadow-primary/35 h-12 w-full gap-2 rounded-xl px-7 text-base font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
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
          "shadow-primary/25 hover:shadow-primary/35 h-12 w-full gap-2 rounded-xl px-7 text-base font-semibold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:w-auto"
        )}
      >
        <span>Create Free Workspace</span>
        <ArrowRight className="size-4" />
      </Link>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "bg-background/60 hover:bg-muted/80 h-12 w-full rounded-xl px-7 text-base font-semibold backdrop-blur sm:w-auto"
        )}
      >
        Sign In to Dashboard
      </Link>
    </div>
  );
}
