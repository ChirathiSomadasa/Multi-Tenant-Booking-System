import * as React from "react";
import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { CtaParallax } from "@/components/motion/cta-parallax";
import { HeroCtaButtons } from "@/components/auth/hero-cta-buttons";

export function FinalCta() {
  return (
    <section className="container mx-auto max-w-6xl px-4 pb-24 sm:px-6 sm:pb-32">
      <Reveal>
        <CtaParallax
          background={
            <Image
              src="/hero/hero-main.webp"
              alt=""
              fill
              sizes="(max-width: 1152px) 100vw, 1152px"
              className="object-cover object-center"
            />
          }
        >
          <div className="mx-auto max-w-2xl space-y-5 py-4 sm:py-6">
            <h2 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl">
              Ready to simplify your{" "}
              <em className="font-serif-accent font-normal text-emerald-300 italic">
                scheduling
              </em>
              ?
            </h2>
            <p className="text-base leading-relaxed text-stone-200 sm:text-lg">
              Launch a calm, fast booking page for your local business in
              minutes. Free to start, no credit card needed.
            </p>
            <div className="flex justify-center pt-2">
              <HeroCtaButtons align="center" variant="hero" />
            </div>
          </div>
        </CtaParallax>
      </Reveal>
    </section>
  );
}
