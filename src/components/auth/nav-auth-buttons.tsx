"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "@/lib/utils";

interface NavAuthButtonsProps {
  isOverHero?: boolean;
}

export function NavAuthButtons({ isOverHero = false }: NavAuthButtonsProps = {}) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "h-8 w-16 animate-pulse rounded-xl",
            isOverHero ? "bg-white/20" : "bg-muted/50"
          )}
        />
        <div
          className={cn(
            "h-8 w-24 animate-pulse rounded-xl",
            isOverHero ? "bg-white/20" : "bg-muted/50"
          )}
        />
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2.5">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "shadow-primary/25 hover:shadow-primary/35 gap-1.5 rounded-xl text-xs font-semibold shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg sm:text-sm"
          )}
        >
          <LayoutDashboard className="size-3.5" />
          <span>Dashboard</span>
        </Link>
        <SignOutButton
          variant="ghost"
          size="sm"
          className={cn(
            "rounded-xl text-xs font-semibold sm:text-sm transition-colors",
            isOverHero
              ? "text-white/90 hover:text-white hover:bg-white/15"
              : "hover:bg-muted/80 text-foreground"
          )}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "rounded-xl text-xs font-semibold sm:text-sm transition-colors",
          isOverHero
            ? "text-white/90 hover:text-white hover:bg-white/15"
            : "hover:bg-muted/80 text-foreground"
        )}
      >
        Log in
      </Link>
      <Link
        href="/signup"
        className={cn(
          buttonVariants({ variant: "default", size: "sm" }),
          "shadow-primary/25 hover:shadow-primary/35 gap-1.5 rounded-xl text-xs font-semibold shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 sm:text-sm"
        )}
      >
        <span>Get Started</span>
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}
