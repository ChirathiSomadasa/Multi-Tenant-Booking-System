import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SlidingAuthShell } from "@/components/auth/sliding-auth-shell";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-theme bg-background text-foreground relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-clip px-4 py-16 sm:px-6">
      {/* Back to Home Link */}
      <div className="absolute top-6 left-4 z-20 sm:left-8">
        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:outline-none"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Sliding Two-Panel Auth Container */}
      <SlidingAuthShell />

      {/* Route slot kept for Next.js layout contract */}
      {children}
    </div>
  );
}
