"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, Menu, X } from "lucide-react";
import { NavAuthButtons } from "@/components/auth/nav-auth-buttons";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { id: "features", label: "Features", href: "#features" },
  { id: "how-it-works", label: "How it works", href: "#how-it-works" },
  { id: "faq", label: "FAQ", href: "#faq" },
] as const;

export function LandingNavbar() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string | null>(null);

  React.useEffect(() => {
    function handleScroll() {
      if (window.scrollY > 24) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  React.useEffect(() => {
    const targets = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0 }
    );

    for (const el of targets) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Close mobile menu on Escape key
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 transition-all duration-300",
        isScrolled
          ? "border-border/50 bg-background/85 border-b shadow-sm backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className={cn(
            "group focus-visible:ring-primary flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
            isScrolled ? "text-foreground" : "text-white"
          )}
        >
          <div className="from-primary to-primary/80 text-primary-foreground shadow-primary/25 flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr shadow-sm transition-transform group-hover:scale-105 group-active:scale-95">
            <Calendar className="size-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            BookEase
          </span>
        </Link>

        {/* Desktop Navigation Links with Underline Slide */}
        <nav
          aria-label="Main Navigation"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = isScrolled && activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={cn(
                  "focus-visible:ring-primary relative rounded-md px-1.5 py-1 transition-colors after:absolute after:right-1.5 after:bottom-0 after:left-1.5 after:h-0.5 after:origin-left after:rounded-full after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 active:scale-[0.98] focus-visible:ring-2 focus-visible:outline-none motion-reduce:after:transition-none",
                  isScrolled
                    ? "after:bg-primary text-muted-foreground hover:text-foreground"
                    : "text-white/85 after:bg-emerald-400 hover:text-white",
                  isActive
                    ? "text-foreground font-semibold after:scale-x-100"
                    : "after:scale-x-0"
                )}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center md:flex">
          <NavAuthButtons isOverHero={!isScrolled} />
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
          className={cn(
            "focus-visible:ring-primary flex size-10 items-center justify-center rounded-xl border p-2 transition-all active:scale-95 focus-visible:ring-2 focus-visible:outline-none md:hidden",
            isScrolled
              ? "border-border/60 bg-muted/30 text-foreground hover:bg-muted/70"
              : "border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
          )}
        >
          {mobileMenuOpen ? (
            <X className="size-5" />
          ) : (
            <Menu className="size-5" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-border/80 bg-background/95 animate-in fade-in slide-in-from-top-3 border-b shadow-xl backdrop-blur-2xl duration-200 md:hidden">
          <div className="container mx-auto flex flex-col gap-4 px-6 py-6">
            <nav className="text-foreground flex flex-col gap-2 font-medium">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:bg-muted focus-visible:ring-primary rounded-lg px-3 py-2 text-base transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="border-border/60 border-t pt-4">
              <NavAuthButtons isOverHero={false} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
