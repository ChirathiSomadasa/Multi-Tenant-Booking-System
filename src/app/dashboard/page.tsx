"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  ShieldCheck,
  Building2,
  Users,
  DollarSign,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Scissors,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { useSession } from "@/lib/auth-client";
import { cn } from "cn";

// Seeded & mock data for live dashboard experience
const initialAppointments = [
  {
    id: "b-01",
    customer: "Alice Smith",
    email: "alice@example.com",
    service: "Haircut",
    staff: "Sarah Staff",
    date: "Today",
    time: "09:30 - 10:15 AM",
    duration: 45,
    buffer: 15,
    price: "$35.00",
    status: "CONFIRMED",
  },
  {
    id: "b-02",
    customer: "Elena Vance",
    email: "elena@example.com",
    service: "Colour Treatment",
    staff: "Demo Owner",
    date: "Today",
    time: "11:00 - 12:30 PM",
    duration: 90,
    buffer: 15,
    price: "$85.00",
    status: "CONFIRMED",
  },
  {
    id: "b-03",
    customer: "David Miller",
    email: "david.m@example.com",
    service: "Beard Trim",
    staff: "Sarah Staff",
    date: "Today",
    time: "02:00 - 02:20 PM",
    duration: 20,
    buffer: 10,
    price: "$20.00",
    status: "COMPLETED",
  },
  {
    id: "b-04",
    customer: "Sophia Patel",
    email: "sophia@example.com",
    service: "Haircut & Styling",
    staff: "Demo Owner",
    date: "Tomorrow",
    time: "10:00 - 10:45 AM",
    duration: 45,
    buffer: 15,
    price: "$35.00",
    status: "CONFIRMED",
  },
  {
    id: "b-05",
    customer: "Marcus Zhang",
    email: "marcus.z@example.com",
    service: "Colour Treatment",
    staff: "Sarah Staff",
    date: "Tomorrow",
    time: "01:30 - 03:00 PM",
    duration: 90,
    buffer: 15,
    price: "$85.00",
    status: "CONFIRMED",
  },
];

const initialServices = [
  {
    name: "Haircut",
    duration: 45,
    buffer: 15,
    priceCents: 3500,
    description: "Standard cut, wash, and style for men and women",
  },
  {
    name: "Colour Treatment",
    duration: 90,
    buffer: 15,
    priceCents: 8500,
    description: "Full head single process colour and toner rinse",
  },
  {
    name: "Beard & Fringe Trim",
    duration: 20,
    buffer: 10,
    priceCents: 2000,
    description: "Quick touch-up and precision edge work",
  },
];

const staffMembers = [
  {
    name: "Demo Owner",
    email: "demo@example.com",
    role: "OWNER",
    days: "Mon - Fri",
    hours: "09:00 - 17:00",
  },
  {
    name: "Sarah Staff",
    email: "staff@example.com",
    role: "STAFF",
    days: "Mon - Fri",
    hours: "09:00 - 17:00",
  },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;

  const [activeTab, setActiveTab] = React.useState<
    "overview" | "appointments" | "services" | "staff"
  >("overview");
  const [filterStatus, setFilterStatus] = React.useState<string>("ALL");
  const [copied, setCopied] = React.useState(false);

  function copyPublicLink() {
    navigator.clipboard.writeText("http://localhost:3000/sunrise-salon");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const filteredAppointments =
    filterStatus === "ALL"
      ? initialAppointments
      : initialAppointments.filter((a) => a.status === filterStatus);

  return (
    <div className="bg-muted/20 text-foreground flex min-h-screen flex-col">
      {/* Top Application Bar */}
      <header className="border-border/60 bg-background/95 sticky top-0 z-40 w-full border-b backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5 font-bold">
              <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-sm">
                <Calendar className="size-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">
                BookEase
              </span>
            </Link>

            <div className="border-border/60 hidden items-center gap-2 border-l pl-3 sm:flex">
              <div className="bg-muted flex items-center gap-2 rounded-lg px-2.5 py-1 text-xs font-medium">
                <Building2 className="text-primary size-3.5" />
                <span className="text-foreground font-semibold">
                  Sunrise Salon
                </span>
                <span className="text-muted-foreground bg-background border-border/50 rounded border px-1.5 py-0.5 font-mono text-[10px]">
                  Asia/Colombo
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* User Profile Info */}
            <div className="bg-muted/50 border-border/50 flex items-center gap-2.5 rounded-xl border px-2 py-1">
              <div className="bg-primary/10 text-primary flex size-7 items-center justify-center rounded-lg text-xs font-bold">
                {user?.name?.[0]?.toUpperCase() ||
                  user?.email?.[0]?.toUpperCase() ||
                  "U"}
              </div>
              <div className="hidden text-left text-xs leading-tight md:block">
                <p className="text-foreground font-semibold">
                  {user?.name ||
                    user?.email?.split("@")[0] ||
                    "Authenticated User"}
                </p>
                <p className="text-muted-foreground max-w-[140px] truncate text-[10px]">
                  {user?.email || "Workspace Owner"}
                </p>
              </div>
              <span className="text-primary bg-primary/10 hidden rounded px-1.5 py-0.5 text-[10px] font-bold uppercase lg:inline-flex">
                Owner
              </span>
            </div>

            <SignOutButton
              variant="outline"
              size="sm"
              className="border-border/80 h-8 rounded-lg text-xs"
            />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="container mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {/* Welcome Banner */}
        <div className="border-border/60 flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back,{" "}
              {user?.name || user?.email?.split("@")[0] || "Partner"}
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Here is your salon schedule and availability overview for{" "}
              <span className="text-foreground font-semibold">
                Sunrise Salon
              </span>
              .
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={copyPublicLink}
              className="border-border/80 h-9 gap-1.5 rounded-xl text-xs"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-emerald-600" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  <span>Copy Booking Link</span>
                </>
              )}
            </Button>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "h-9 gap-1.5 rounded-xl text-xs shadow-sm"
              )}
            >
              <span>View Public Page</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="border-border/60 mt-6 flex gap-2 overflow-x-auto border-b pb-px">
          {[
            { id: "overview", label: "Overview", icon: CalendarDays },
            { id: "appointments", label: "Appointments", icon: Calendar },
            { id: "services", label: "Services & Pricing", icon: Scissors },
            { id: "staff", label: "Staff & Availability", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  "flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm",
                  isActive
                    ? "border-primary text-primary bg-primary/5 rounded-t-lg"
                    : "text-muted-foreground hover:text-foreground hover:border-border border-transparent"
                )}
              >
                <Icon className="size-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="mt-6 space-y-8">
            {/* KPI Stat Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Card className="border-border/70 rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
                  <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                    Today&apos;s Bookings
                  </span>
                  <div className="bg-primary/10 text-primary rounded-lg p-2">
                    <Calendar className="size-4" />
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <p className="text-2xl font-bold">3</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 className="size-3" />
                    <span>All slots confirmed</span>
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/70 rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
                  <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                    Active Staff
                  </span>
                  <div className="rounded-lg bg-purple-500/10 p-2 text-purple-600">
                    <Users className="size-4" />
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <p className="text-2xl font-bold">2 Stylists</p>
                  <p className="text-muted-foreground mt-1 text-[11px]">
                    09:00 - 17:00 on duty
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/70 rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
                  <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                    Services Listed
                  </span>
                  <div className="rounded-lg bg-sky-500/10 p-2 text-sky-600">
                    <Scissors className="size-4" />
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <p className="text-2xl font-bold">3 Active</p>
                  <p className="text-muted-foreground mt-1 text-[11px]">
                    With buffer times
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/70 rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
                  <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                    Today&apos;s Revenue
                  </span>
                  <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
                    <DollarSign className="size-4" />
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <p className="text-2xl font-bold">$140.00</p>
                  <p className="text-muted-foreground mt-1 text-[11px]">
                    Avg $46.60 / client
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Split Content: Upcoming Appointments + Workspace Details */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Left Column: Upcoming Appointments (2 cols) */}
              <div className="space-y-4 lg:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Upcoming Appointments</h2>
                  <button
                    onClick={() => setActiveTab("appointments")}
                    className="text-primary flex items-center gap-1 text-xs font-semibold hover:underline"
                  >
                    View All ({initialAppointments.length})
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>

                <div className="space-y-3">
                  {initialAppointments.slice(0, 3).map((appointment) => (
                    <Card
                      key={appointment.id}
                      className="border-border/70 rounded-xl p-4 transition-shadow hover:shadow-md"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                          <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl text-sm font-bold">
                            {appointment.customer[0]}
                          </div>
                          <div>
                            <p className="text-foreground text-sm font-bold">
                              {appointment.customer}
                            </p>
                            <p className="text-muted-foreground text-xs">
                              {appointment.service} • Assigned to{" "}
                              {appointment.staff}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="text-foreground text-xs font-bold">
                              {appointment.date} • {appointment.time}
                            </p>
                            <p className="text-muted-foreground text-[11px]">
                              {appointment.duration} min (+{appointment.buffer}m
                              buffer)
                            </p>
                          </div>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                              appointment.status === "CONFIRMED"
                                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {appointment.status}
                          </span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Right Column: Workspace Status & Shortcuts */}
              <div className="space-y-4">
                <h2 className="text-lg font-bold">Workspace Details</h2>

                <Card className="border-border/70 bg-card/60 space-y-4 rounded-2xl p-5">
                  <div className="space-y-2">
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Business Identity
                    </p>
                    <div className="bg-muted/60 space-y-1.5 rounded-xl p-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Name:</span>
                        <span className="text-foreground font-semibold">
                          Sunrise Salon
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Slug:</span>
                        <span className="text-foreground font-mono font-semibold">
                          sunrise-salon
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Timezone:</span>
                        <span className="text-foreground font-semibold">
                          Asia/Colombo (UTC+5:30)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                      Public Client Booking Link
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value="http://localhost:3000/sunrise-salon"
                        className="bg-muted/80 border-border/60 text-muted-foreground w-full rounded-lg border px-2.5 py-1.5 font-mono text-xs"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={copyPublicLink}
                        className="size-8 shrink-0 rounded-lg p-0"
                      >
                        {copied ? (
                          <Check className="size-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="border-border/50 border-t pt-2">
                    <div className="text-muted-foreground flex items-center gap-2 text-xs">
                      <ShieldCheck className="size-4 text-emerald-600" />
                      <span>Multi-tenant data isolation active</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: APPOINTMENTS */}
        {activeTab === "appointments" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold">All Appointments</h2>
                <p className="text-muted-foreground text-xs">
                  View and manage booking slots, customer records, and
                  cancellations.
                </p>
              </div>

              {/* Status Filter Buttons */}
              <div className="bg-muted flex items-center gap-1.5 rounded-xl p-1">
                {["ALL", "CONFIRMED", "COMPLETED"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                      filterStatus === status
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Appointments Table */}
            <Card className="border-border/70 overflow-hidden rounded-2xl shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/60 border-border/60 text-muted-foreground border-b text-[10px] tracking-wider uppercase">
                    <tr>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">Service</th>
                      <th className="px-4 py-3">Assigned Staff</th>
                      <th className="px-4 py-3">Date & Time</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-border/60 divide-y">
                    {filteredAppointments.map((a) => (
                      <tr
                        key={a.id}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="text-foreground px-4 py-3.5 font-semibold">
                          <div>{a.customer}</div>
                          <div className="text-muted-foreground text-[11px] font-normal">
                            {a.email}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-foreground font-medium">
                            {a.service}
                          </span>
                          <div className="text-muted-foreground text-[11px]">
                            {a.duration} min (+{a.buffer}m buffer)
                          </div>
                        </td>
                        <td className="text-foreground px-4 py-3.5 font-medium">
                          {a.staff}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold">{a.date}</div>
                          <div className="text-muted-foreground font-mono text-[11px]">
                            {a.time}
                          </div>
                        </td>
                        <td className="text-foreground px-4 py-3.5 font-semibold">
                          {a.price}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                              a.status === "CONFIRMED"
                                ? "border border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: SERVICES */}
        {activeTab === "services" && (
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold">Configured Services</h2>
              <p className="text-muted-foreground text-xs">
                Services configured for Sunrise Salon with automated buffer time
                enforcement.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {initialServices.map((service) => (
                <Card
                  key={service.name}
                  className="border-border/70 space-y-4 rounded-2xl p-5 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                      <Scissors className="size-5" />
                    </div>
                    <span className="text-foreground text-lg font-bold">
                      ${(service.priceCents / 100).toFixed(2)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-foreground text-base font-bold">
                      {service.name}
                    </h3>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {service.description}
                    </p>
                  </div>

                  <div className="border-border/50 text-muted-foreground flex items-center justify-between border-t pt-3 text-xs">
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="text-primary size-3.5" />
                      {service.duration} mins
                    </span>
                    <span className="bg-muted text-foreground rounded px-2 py-0.5 text-[11px] font-medium">
                      +{service.buffer} min buffer
                    </span>
                  </div>
                </Card>
              ))}
            </div>

            <div className="border-primary/20 bg-primary/5 text-muted-foreground flex items-start gap-3 rounded-2xl border p-4 text-xs leading-relaxed">
              <Sparkles className="text-primary mt-0.5 size-4 shrink-0" />
              <div>
                <span className="text-foreground font-semibold">
                  How Buffer Minutes Work:
                </span>{" "}
                When a customer books a 45-minute Haircut with 15 minutes
                buffer, the system reserves a full 60-minute window in staff
                availability, ensuring staff have time to clean and prepare
                between appointments.
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STAFF & AVAILABILITY */}
        {activeTab === "staff" && (
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold">
                Staff Members & Working Hours
              </h2>
              <p className="text-muted-foreground text-xs">
                Staff schedules are stored as minutes from midnight (09:00 = 540
                min, 17:00 = 1020 min) in Asia/Colombo timezone.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {staffMembers.map((staff) => (
                <Card
                  key={staff.email}
                  className="border-border/70 space-y-4 rounded-2xl p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-purple-500/10 text-sm font-bold text-purple-600">
                        {staff.name[0]}
                      </div>
                      <div>
                        <p className="text-foreground text-sm font-bold">
                          {staff.name}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {staff.email}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
                        staff.role === "OWNER"
                          ? "bg-primary/10 text-primary border-primary/20 border"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {staff.role}
                    </span>
                  </div>

                  <div className="bg-muted/60 space-y-2 rounded-xl p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Working Days:
                      </span>
                      <span className="text-foreground font-semibold">
                        {staff.days} (Monday - Friday)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hours:</span>
                      <span className="text-foreground font-semibold">
                        {staff.hours} (540 - 1020 mins)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <span className="flex items-center gap-1 font-medium text-emerald-600">
                        <CheckCircle2 className="size-3" />
                        Available for Bookings
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-border/60 bg-background/80 text-muted-foreground border-t py-6 text-xs">
        <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="text-foreground font-bold">BookEase</span>
            <span>&copy; 2026 Multi-Tenant Booking System</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Tenant: Sunrise Salon</span>
            <span>•</span>
            <span>Postgres on Neon</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
