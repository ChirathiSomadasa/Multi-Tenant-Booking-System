import * as React from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-stone-950 py-16 text-stone-400">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & Short Description */}
          <div className="space-y-4 md:col-span-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg text-white transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
            >
              <div className="flex size-8 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <Calendar className="size-4" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">
                BookEase
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-stone-400">
              Clean, conflict-free online booking for salons, clinics, tutors,
              studios, trainers, and independent local businesses.
            </p>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-items-end">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-stone-200 uppercase">
                Product
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="#features"
                    className="inline-block rounded px-0.5 py-0.5 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="inline-block rounded px-0.5 py-0.5 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                  >
                    How it works
                  </a>
                </li>
                <li>
                  <a
                    href="#faq"
                    className="inline-block rounded px-0.5 py-0.5 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-stone-200 uppercase">
                Account
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/login"
                    className="inline-block rounded px-0.5 py-0.5 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                  >
                    Log in
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signup"
                    className="inline-block rounded px-0.5 py-0.5 font-semibold text-emerald-400 transition-colors hover:text-emerald-300 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                  >
                    Get started
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-stone-500 sm:flex-row">
          <p>&copy; 2026 BookEase. All rights reserved.</p>
          <p>Built for appointment-based teams.</p>
        </div>
      </div>
    </footer>
  );
}
