"use client";

import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "@/lib/utils";

export function NavAuthButtons() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex items-center gap-3">
        <div className="bg-muted/50 h-8 w-16 animate-pulse rounded-xl" />
        <div className="bg-muted/50 h-8 w-24 animate-pulse rounded-xl" />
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
          className="hover:bg-muted/80 rounded-xl text-xs font-semibold sm:text-sm"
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
          "hover:bg-muted/80 rounded-xl text-xs font-semibold sm:text-sm"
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
