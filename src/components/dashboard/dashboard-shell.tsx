"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  LayoutDashboard,
  CalendarCheck2,
  Layers,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/dashboard/bookings",
    label: "Bookings",
    icon: CalendarCheck2,
    exact: false,
  },
  {
    href: "/dashboard/services",
    label: "Services",
    icon: Layers,
    exact: false,
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
    exact: false,
  },
] as const;

interface DashboardShellProps {
  userEmail: string;
  children: React.ReactNode;
}

export function DashboardShell({ userEmail, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname?.startsWith(href) ?? false;
  }

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="border-border bg-sidebar hidden w-64 shrink-0 flex-col justify-between border-r lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div>
          {/* Brand Header */}
          <div className="border-border flex h-16 items-center border-b px-5">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg font-semibold transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-xl shadow-xs">
                <Calendar className="size-4" />
              </div>
              <span className="text-lg font-bold tracking-tight">BookEase</span>
            </Link>
          </div>

          {/* Navigation */}
          <nav aria-label="Dashboard Navigation" className="space-y-1 p-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                    active
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 shrink-0",
                      active ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footer */}
        <div className="border-border space-y-3 border-t p-4">
          <div className="truncate px-1 text-xs font-medium text-muted-foreground">
            {userEmail}
          </div>
          <SignOutButton
            variant="outline"
            size="sm"
            className="w-full justify-center rounded-xl"
          />
        </div>
      </aside>

      {/* Mobile & Tablet Top Bar */}
      <header className="border-border bg-background/95 sticky top-0 z-40 border-b backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg font-semibold"
          >
            <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-xl shadow-xs">
              <Calendar className="size-4" />
            </div>
            <span className="text-lg font-bold tracking-tight">BookEase</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            className="border-border bg-card text-foreground hover:bg-muted flex size-9 items-center justify-center rounded-xl border transition-colors"
          >
            {mobileOpen ? (
              <X className="size-4" />
            ) : (
              <Menu className="size-4" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-border bg-background border-t px-4 py-4 shadow-lg">
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                      active
                        ? "bg-accent text-accent-foreground font-semibold"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="border-border mt-4 flex items-center justify-between gap-3 border-t pt-4">
              <span className="text-muted-foreground truncate text-xs">
                {userEmail}
              </span>
              <SignOutButton variant="outline" size="sm" />
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
