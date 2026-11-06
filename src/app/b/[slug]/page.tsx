import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Globe, ArrowRight, Calendar, Sparkles } from "lucide-react";
import { getTenantBySlug } from "@/lib/tenants";
import { listServices } from "@/lib/services";
import { formatPrice } from "@/lib/booking-dates";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const instant = false;

interface PublicTenantPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PublicTenantPage({ params }: PublicTenantPageProps) {
  const { slug } = await params;
  const tenant = await getTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  const services = await listServices(tenant.id, false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header bar */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-md sticky top-0 z-20">
        <div className="container mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-sm">
              <Calendar className="size-4" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">
              {tenant.name}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Globe className="size-3.5 text-primary" />
            <span className="hidden sm:inline">Timezone:</span>
            <span className="font-medium text-foreground">{tenant.timezone}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-4xl flex-1 px-4 py-10 sm:px-6">
        {/* Business Title & Welcome Card */}
        <div className="mb-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
            <Sparkles className="size-3.5" />
            <span>Online Booking</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Book an Appointment
          </h1>
          <p className="mt-2 text-muted-foreground text-sm sm:text-base max-w-xl">
            Choose a service below to view open dates and available appointment times.
          </p>
        </div>

        {/* Services List */}
        {services.length === 0 ? (
          <Card className="border-border/60 p-12 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-4">
              <Calendar className="size-6" />
            </div>
            <h2 className="text-lg font-bold">No services currently available</h2>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
              This business has not published any services for online booking yet. Please check back later.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {services.map((service) => (
              <Card
                key={service.id}
                className="group border-border/60 hover:border-primary/50 transition-all hover:shadow-md flex flex-col justify-between"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
                      {service.name}
                    </CardTitle>
                    <span className="text-lg font-extrabold text-foreground shrink-0">
                      {formatPrice(service.priceCents)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 flex items-center justify-between gap-4 mt-auto">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5 text-primary" />
                    <span>{service.durationMin} minutes</span>
                  </div>

                  <Link
                    href={`/b/${tenant.slug}/book?service=${service.id}`}
                    className={cn(
                      buttonVariants({ size: "sm" }),
                      "gap-1.5 rounded-lg font-semibold shadow-sm"
                    )}
                  >
                    <span>Select</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        <p>
          Powered by{" "}
          <Link href="/" className="font-semibold text-foreground hover:underline">
            BookEase
          </Link>
        </p>
      </footer>
    </div>
  );
}
