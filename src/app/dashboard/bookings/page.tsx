import * as React from "react";
import { requireTenantMember } from "@/lib/tenant";
import { listBookings } from "@/lib/bookings";
import { listBookingsQuerySchema } from "@/lib/validators/bookings";
import { BookingsManager } from "./bookings-manager";
import { Role, type BookingStatus } from "@/../prisma/generated/client";

export const instant = false;

interface BookingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
  const { tenantId, role, tenant } = await requireTenantMember();

  const rawParams = await searchParams;

  const parsedParams = listBookingsQuerySchema.safeParse({
    status: typeof rawParams.status === "string" ? rawParams.status : undefined,
    startDate:
      typeof rawParams.startDate === "string" ? rawParams.startDate : undefined,
    endDate:
      typeof rawParams.endDate === "string" ? rawParams.endDate : undefined,
    page: typeof rawParams.page === "string" ? rawParams.page : undefined,
    pageSize: 20,
  });

  const validParams = parsedParams.success
    ? parsedParams.data
    : { status: "ALL" as const, page: 1, pageSize: 20 };

  const result = await listBookings(tenantId, {
    status:
      validParams.status === "ALL"
        ? undefined
        : (validParams.status as BookingStatus),
    startDate: validParams.startDate,
    endDate: validParams.endDate,
    page: validParams.page,
    pageSize: 20,
    orderBy: "asc",
  });

  return (
    <BookingsManager
      key={`${validParams.status}-${validParams.startDate ?? ""}-${validParams.endDate ?? ""}-${validParams.page}`}
      initialBookings={result.bookings}
      totalCount={result.totalCount}
      currentPage={result.page}
      totalPages={result.totalPages}
      tenantTimezone={tenant.timezone}
      tenantSlug={tenant.slug}
      isOwner={role === Role.OWNER}
      currentFilters={{
        status: validParams.status,
        startDate: validParams.startDate ?? "",
        endDate: validParams.endDate ?? "",
        page: validParams.page,
      }}
    />
  );
}
