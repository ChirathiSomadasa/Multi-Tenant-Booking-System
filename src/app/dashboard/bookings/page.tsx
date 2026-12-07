import * as React from "react";
import { z } from "zod";
import { requireTenantMember } from "@/lib/tenant";
import { listBookings } from "@/lib/bookings";
import { listBookingsQuerySchema } from "@/lib/validators/bookings";
import { BookingsManager } from "./bookings-manager";
import { Role, type BookingStatus } from "@/../prisma/generated/client";

export const instant = false;

const PAGE_SIZE = 10;
const pageParamSchema = z.coerce.number().int().positive().catch(1);
const sortParamSchema = z.enum(["recent", "date"]).catch("recent");

interface BookingsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
  const { tenantId, role, tenant } = await requireTenantMember();

  const rawParams = await searchParams;
  const validPage = pageParamSchema.parse(
    typeof rawParams.page === "string" ? rawParams.page : undefined
  );
  const validSort = sortParamSchema.parse(
    typeof rawParams.sort === "string" ? rawParams.sort : undefined
  );

  const parsedParams = listBookingsQuerySchema.safeParse({
    status: typeof rawParams.status === "string" ? rawParams.status : undefined,
    startDate:
      typeof rawParams.startDate === "string" ? rawParams.startDate : undefined,
    endDate:
      typeof rawParams.endDate === "string" ? rawParams.endDate : undefined,
    page: validPage,
    pageSize: PAGE_SIZE,
  });

  const validParams = parsedParams.success
    ? parsedParams.data
    : { status: "ALL" as const, page: validPage, pageSize: PAGE_SIZE };

  const result = await listBookings(
    tenantId,
    {
      status:
        validParams.status === "ALL"
          ? undefined
          : (validParams.status as BookingStatus),
      startDate: validParams.startDate,
      endDate: validParams.endDate,
      sort: validSort,
      orderBy: "asc",
    },
    {
      page: validPage,
      pageSize: PAGE_SIZE,
    }
  );

  return (
    <BookingsManager
      key={`${validParams.status}-${validParams.startDate ?? ""}-${validParams.endDate ?? ""}-${validSort}-${result.page}`}
      initialBookings={result.items}
      totalCount={result.total}
      currentPage={result.page}
      pageSize={result.pageSize}
      totalPages={result.totalPages}
      currentSort={validSort}
      tenantTimezone={tenant.timezone}
      tenantSlug={tenant.slug}
      isOwner={role === Role.OWNER}
      currentFilters={{
        status: validParams.status,
        startDate: validParams.startDate ?? "",
        endDate: validParams.endDate ?? "",
        page: result.page,
        sort: validSort,
      }}
    />
  );
}
