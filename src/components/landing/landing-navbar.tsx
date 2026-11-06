"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, Menu, X } from "lucide-react";
import { NavAuthButtons } from "@/components/auth/nav-auth-buttons";
import { cn } from "@/lib/utils";

export function LandingNavbar() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    function handleScroll() {
      if (window.scrollY > 24) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    }

    // Check initial scroll position
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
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
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "border-b border-border/50 bg-background/85 shadow-sm backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className={cn(
            "group flex items-center gap-2.5 text-lg font-bold tracking-tight rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors",
            isScrolled ? "text-foreground" : "text-white"
          )}
        >
          <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-primary/80 text-primary-foreground shadow-sm shadow-primary/25 transition-transform group-hover:scale-105">
            <Calendar className="size-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            BookEase
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Main Navigation"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          <a
            href="#features"
            className={cn(
              "transition-colors rounded-md px-1.5 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              isScrolled
                ? "text-muted-foreground hover:text-foreground"
                : "text-white/80 hover:text-white"
            )}
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className={cn(
              "transition-colors rounded-md px-1.5 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              isScrolled
                ? "text-muted-foreground hover:text-foreground"
                : "text-white/80 hover:text-white"
            )}
          >
            How it works
          </a>
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center md:flex">
          <NavAuthButtons isOverHero={!isScrolled} />
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          className={cn(
            "flex size-10 items-center justify-center rounded-xl border p-2 transition-colors md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            isScrolled
              ? "border-border/60 bg-muted/30 text-foreground hover:bg-muted/70"
              : "border-white/20 bg-white/10 text-white hover:bg-white/20 backdrop-blur-md"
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
        <div className="border-b border-border/80 bg-background/95 shadow-xl backdrop-blur-2xl md:hidden animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="container mx-auto flex flex-col gap-4 px-6 py-6">
            <nav className="flex flex-col gap-3 font-medium text-foreground">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-base transition-colors hover:bg-muted"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-base transition-colors hover:bg-muted"
              >
                How it works
              </a>
            </nav>
            <div className="border-t border-border/60 pt-4">
              <NavAuthButtons isOverHero={false} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
