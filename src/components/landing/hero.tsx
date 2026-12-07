import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { HeroCtaButtons } from "@/components/auth/hero-cta-buttons";
import { HeroParallax } from "@/components/landing/hero-parallax";

export function Hero() {
  return (
    <HeroParallax
      background={
        <Image
          src="/hero/hero-main.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      }
      bottomSlot={
        <a
          href="#features"
          aria-label="Scroll down to features"
          className="group absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-0.5 rounded-md p-1 text-white/65 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <span className="text-[10px] font-semibold tracking-wider uppercase opacity-75 transition-opacity group-hover:opacity-100">
            Scroll
          </span>
          <ChevronDown className="size-4 animate-bounce motion-reduce:animate-none" />
        </a>
      }
    >
      <div className="container mx-auto flex max-w-6xl flex-col justify-center px-4 pt-24 pb-20 sm:px-6 sm:pt-28 sm:pb-24">
        <div className="flex max-w-3xl flex-col items-center text-center sm:items-start sm:text-left">
          {/* Badge */}
          <div className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md duration-700 motion-reduce:animate-none">
            <span className="size-2 rounded-full bg-emerald-400" />
            <span>Booking for local businesses</span>
          </div>

          {/* H1 Headline */}
          <h1 className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-white drop-shadow-md delay-100 duration-700 motion-reduce:animate-none sm:text-6xl lg:text-7xl">
            Let customers book you{" "}
            <span className="bg-gradient-to-r from-white via-amber-100 to-emerald-200 bg-clip-text text-transparent">
              in seconds
            </span>
          </h1>

          {/* Plain Trade-Agnostic Line */}
          <p className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both mt-4 text-base font-medium text-white/90 delay-200 duration-700 motion-reduce:animate-none sm:text-xl">
            For salons, clinics, tutors, studios, trainers, consultants and
            every business that takes appointments.
          </p>

          {/* Subheading */}
          <p className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both mt-3 max-w-2xl text-base leading-relaxed font-normal text-white/80 drop-shadow delay-300 duration-700 motion-reduce:animate-none sm:text-lg">
            Set up your booking page in minutes, manage your weekly hours, and
            accept appointments 24/7 with zero double bookings.
          </p>

          {/* CTA Buttons Island */}
          <div className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both mt-8 w-full delay-500 duration-700 motion-reduce:animate-none">
            <HeroCtaButtons align="left" variant="hero" />
          </div>

          {/* Trust Reassurance & Demo Link */}
          <div className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-white/75 delay-700 duration-700 motion-reduce:animate-none sm:justify-start sm:text-sm">
            <span>Free to start · No card needed</span>
            <span aria-hidden="true" className="text-white/40">
              ·
            </span>
            <Link
              href="/b/demo-salon"
              className="inline-flex items-center gap-1.5 rounded-md font-semibold text-emerald-300 underline-offset-4 transition-colors hover:text-emerald-200 hover:underline focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <span>Try the demo</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </HeroParallax>
  );
}
