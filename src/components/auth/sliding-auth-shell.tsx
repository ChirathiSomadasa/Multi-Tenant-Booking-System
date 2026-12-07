"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, ArrowRight, ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { SignupForm } from "@/components/auth/signup-form";
import { cn } from "@/lib/utils";

export function SlidingAuthShell() {
  const pathname = usePathname();
  const isSignup = pathname?.startsWith("/signup") ?? false;

  return (
    <div className="w-full max-w-[960px]">
      {/* ================================================================= */}
      {/* DESKTOP & TABLET (md+): Two-Panel Card with Overlapping Slide      */}
      {/* ================================================================= */}
      <div className="border-border/60 bg-card relative hidden min-h-[640px] w-full overflow-hidden rounded-2xl border shadow-2xl md:grid md:grid-cols-2">
        {/* Left Slot: Login Form */}
        <div
          aria-hidden={isSignup}
          inert={isSignup}
          className={cn(
            "col-start-1 row-start-1 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
            isSignup
              ? "pointer-events-none -translate-x-6 opacity-0"
              : "translate-x-0 opacity-100"
          )}
        >
          <LoginForm idPrefix="desktop-login" />
        </div>

        {/* Right Slot: Signup Form */}
        <div
          aria-hidden={!isSignup}
          inert={!isSignup}
          className={cn(
            "col-start-2 row-start-1 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
            isSignup
              ? "translate-x-0 opacity-100"
              : "pointer-events-none translate-x-6 opacity-0"
          )}
        >
          <SignupForm idPrefix="desktop-signup" />
        </div>

        {/* Sliding Welcome Overlay Panel */}
        <div
          className={cn(
            "absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden bg-[#047857] text-white shadow-2xl transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform motion-reduce:transition-none",
            isSignup ? "translate-x-0" : "translate-x-full"
          )}
        >
          {/* State A: Shown when viewing Login (Panel on Right) -> Prompt to Sign Up */}
          <div
            aria-hidden={isSignup}
            inert={isSignup}
            className={cn(
              "absolute inset-0 flex flex-col justify-between p-10 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:p-12",
              isSignup
                ? "pointer-events-none translate-x-6 opacity-0"
                : "translate-x-0 opacity-100"
            )}
          >
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 rounded-lg text-white transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-white text-[#047857] shadow-sm">
                <Calendar className="size-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                BookEase
              </span>
            </Link>

            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-white">
                New here?
              </h2>
              <p className="text-sm leading-relaxed text-white/85">
                Create your BookEase workspace in minutes and let customers book
                appointments without the back-and-forth.
              </p>
              <div className="pt-2">
                <Link
                  href="/signup"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/80 bg-white/10 px-6 text-sm font-semibold text-white transition-all hover:bg-white hover:text-[#047857] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  <span>Sign up</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            <p className="text-xs text-white/70">
              &copy; 2026 BookEase. Simple booking for local businesses.
            </p>
          </div>

          {/* State B: Shown when viewing Signup (Panel on Left) -> Prompt to Log In */}
          <div
            aria-hidden={!isSignup}
            inert={!isSignup}
            className={cn(
              "absolute inset-0 flex flex-col justify-between p-10 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:p-12",
              isSignup
                ? "translate-x-0 opacity-100"
                : "pointer-events-none -translate-x-6 opacity-0"
            )}
          >
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 rounded-lg text-white transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-white text-[#047857] shadow-sm">
                <Calendar className="size-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                BookEase
              </span>
            </Link>

            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-white">
                Welcome back!
              </h2>
              <p className="text-sm leading-relaxed text-white/85">
                Already have a BookEase workspace? Log in to manage your
                services, weekly hours, and upcoming appointments.
              </p>
              <div className="pt-2">
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/80 bg-white/10 px-6 text-sm font-semibold text-white transition-all hover:bg-white hover:text-[#047857] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  <ArrowLeft className="size-4" />
                  <span>Log in</span>
                </Link>
              </div>
            </div>

            <p className="text-xs text-white/70">
              &copy; 2026 BookEase. Simple booking for local businesses.
            </p>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MOBILE (< md): Compact Welcome Banner + Sliding Form Track         */}
      {/* ================================================================= */}
      <div className="border-border/60 bg-card w-full overflow-hidden rounded-2xl border shadow-xl md:hidden">
        {/* Top Dark Green Welcome Banner */}
        <div className="bg-[#047857] px-6 py-6 text-white">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <div className="flex size-8 items-center justify-center rounded-lg bg-white text-[#047857] shadow-sm">
                <Calendar className="size-4" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                BookEase
              </span>
            </Link>

            <Link
              href={isSignup ? "/login" : "/signup"}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/80 bg-white/10 px-4 text-xs font-semibold text-white transition-all hover:bg-white hover:text-[#047857] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <span>{isSignup ? "Log in" : "Sign up"}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4">
            <h2 className="text-xl font-bold tracking-tight text-white">
              {isSignup ? "Welcome back!" : "New here?"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-white/85">
              {isSignup
                ? "Already have a workspace? Switch to log in."
                : "Create your workspace and start taking bookings in minutes."}
            </p>
          </div>
        </div>

        {/* Horizontal Sliding Track for Forms */}
        <div className="overflow-hidden">
          <div
            className={cn(
              "flex w-[200%] items-start transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform motion-reduce:transition-none",
              isSignup ? "-translate-x-1/2" : "translate-x-0"
            )}
          >
            <div
              className="w-1/2 shrink-0"
              aria-hidden={isSignup}
              inert={isSignup}
            >
              <LoginForm idPrefix="mobile-login" />
            </div>
            <div
              className="w-1/2 shrink-0"
              aria-hidden={!isSignup}
              inert={!isSignup}
            >
              <SignupForm idPrefix="mobile-signup" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
