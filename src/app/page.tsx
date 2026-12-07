import React, { Suspense } from "react";
import { Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { Hero } from "@/components/landing/hero";
import { BusinessMarquee } from "@/components/landing/business-marquee";
import { FeaturesBento } from "@/components/landing/features-bento";
import { InteractiveDemo } from "@/components/landing/interactive-demo";
import { HowItWorks } from "@/components/landing/how-it-works";
import { FaqSection } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/landing-footer";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { BackToTop } from "@/components/motion/back-to-top";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { cn } from "@/lib/utils";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-landing-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-landing-serif",
  display: "swap",
});

export default function Home() {
  return (
    <div
      className={cn(
        "landing bg-background text-foreground relative flex min-h-screen flex-col overflow-x-clip selection:bg-emerald-500/20 selection:text-emerald-900 dark:selection:text-emerald-200",
        plusJakartaSans.variable,
        instrumentSerif.variable
      )}
    >
      {/* Top Scroll Progress Bar */}
      <ScrollProgress />

      {/* Auth error notification banner (shown when redirect params like ?error=account_not_linked are present) */}
      <Suspense fallback={null}>
        <AuthErrorBanner />
      </Suspense>

      {/* Fixed Transparent / Blurred Navigation Bar */}
      <LandingNavbar />

      {/* Main Content */}
      <main className="flex-1">
        {/* Full-Screen Parallax Hero */}
        <Hero />

        {/* Seamless gradient fade from the dark hero overlay into the landing surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-10 -mt-12 h-24 bg-[linear-gradient(to_bottom,transparent_0%,rgba(12,10,9,0.88)_50%,var(--background)_100%)]"
        />

        {/* 1. Infinite CSS Marquee of Local Business Types */}
        <BusinessMarquee />

        {/* 2. Asymmetric 6-Tile Features Bento Grid with Spotlight Hover */}
        <FeaturesBento />

        {/* 3. Dark "See it in action" Auto-Playing 3-Step Demo */}
        <InteractiveDemo />

        {/* 4. Three-Step Horizontal / Vertical Animated Timeline */}
        <HowItWorks />

        {/* 5. Accessible FAQ Accordion */}
        <FaqSection />

        {/* 6. Final Call-to-Action Band with Hero Photo Parallax */}
        <FinalCta />
      </main>

      {/* Dark Footer */}
      <LandingFooter />

      {/* Floating Back-to-Top Button */}
      <BackToTop />
    </div>
  );
}
