import { db } from "@/lib/db";
import {
  BookingStatus,
  type Booking,
  type Customer,
  type Service,
  type Prisma,
} from "../../prisma/generated/client";
import {
  getTenantTodayString,
  formatBookingDateTime,
} from "@/lib/booking-dates";
import { localMinuteToUtcDate } from "@/lib/availability";

export { formatBookingDateTime };

export type BookingSortOption = "recent" | "date";

export interface ListBookingsFilters {
  status?: BookingStatus | "ALL";
  startDate?: string | Date;
  endDate?: string | Date;
  page?: number;
  pageSize?: number;
  orderBy?: "asc" | "desc";
  sort?: BookingSortOption;
}

export type BookingItem = Booking & {
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  service: {
    id: string;
    name: string;
    durationMin: number;
    priceCents: number;
  };
  membership?: {
    id: string;
    user?: {
      id: string;
      name: string | null;
      email: string;
    } | null;
  } | null;
};

export interface ListBookingsPagination {
  page?: number;
  pageSize?: number;
}

export interface ListBookingsResult {
  items: BookingItem[];
  total: number;
  bookings: BookingItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Lists bookings belonging to a specific tenant with status and date filters,
 * ordered by recently updated ("recent": updatedAt desc, id desc) by default,
 * or by appointment date ("date": startsAt asc, id asc), with pagination (default 10).
 *
 * Strict multi-tenant isolation: Always filters by tenantId.
 */
export async function listBookings(
  tenantId: string,
  filters?: ListBookingsFilters,
  pagination?: ListBookingsPagination
): Promise<ListBookingsResult> {
  const requestedPage = Math.max(1, pagination?.page ?? filters?.page ?? 1);
  const pageSize = Math.max(1, pagination?.pageSize ?? filters?.pageSize ?? 10);
  const sort: BookingSortOption = filters?.sort ?? "recent";
  const dateOrder = filters?.orderBy ?? "asc";
  const orderBy: Prisma.BookingOrderByWithRelationInput[] =
    sort === "date"
      ? [{ startsAt: dateOrder }, { id: dateOrder }]
      : [{ updatedAt: "desc" }, { id: "desc" }];

  const whereClause: Prisma.BookingWhereInput = {
    tenantId,
  };

  if (filters?.status && filters.status !== "ALL") {
    whereClause.status = filters.status;
  }

  const startsAtFilter: Prisma.DateTimeFilter = {};

  if (filters?.startDate) {
    const parsedStart =
      typeof filters.startDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(filters.startDate)
        ? new Date(`${filters.startDate}T00:00:00.000Z`)
        : new Date(filters.startDate);

    if (!isNaN(parsedStart.getTime())) {
      startsAtFilter.gte = parsedStart;
    }
  }

  if (filters?.endDate) {
    const parsedEnd =
      typeof filters.endDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(filters.endDate)
        ? new Date(`${filters.endDate}T23:59:59.999Z`)
        : new Date(filters.endDate);

    if (!isNaN(parsedEnd.getTime())) {
      startsAtFilter.lte = parsedEnd;
    }
  }

  if (Object.keys(startsAtFilter).length > 0) {
    whereClause.startsAt = startsAtFilter;
  }

  const { items, total, page, totalPages } = await db.$transaction(
    async (tx) => {
      const totalCount = await tx.booking.count({
        where: whereClause,
      });

      const computedTotalPages = Math.ceil(totalCount / pageSize);
      const clampedPage =
        computedTotalPages === 0
          ? 1
          : Math.min(Math.max(1, requestedPage), computedTotalPages);
      const skip = (clampedPage - 1) * pageSize;

      const rows = await tx.booking.findMany({
        where: whereClause,
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              durationMin: true,
              priceCents: true,
            },
          },
          membership: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy,
        skip,
        take: pageSize,
      });

      return {
        items: rows,
        total: totalCount,
        page: clampedPage,
        totalPages: computedTotalPages,
      };
    }
  );

  return {
    items,
    total,
    bookings: items,
    totalCount: total,
    page,
    pageSize,
    totalPages,
  };
}

/**
 * Updates a booking's status (COMPLETED, NO_SHOW, CANCELLED, etc.).
 *
 * Strict multi-tenant isolation: Always filters by BOTH id and tenantId.
 * If the booking does not exist or belongs to another tenant, returns null
 * without modifying any record.
 */
export async function updateBookingStatus(
  tenantId: string,
  id: string,
  status: BookingStatus
): Promise<
  | (Booking & {
      customer: Customer;
      service: Service;
    })
  | null
> {
  const existing = await db.booking.findFirst({
    where: {
      id,
      tenantId,
    },
  });

  if (!existing) {
    return null;
  }

  return await db.booking.update({
    where: {
      id: existing.id,
    },
    data: {
      status,
    },
    include: {
      customer: true,
      service: true,
    },
  });
}

export interface DashboardSummary {
  todayBookingsCount: number;
  next7DaysBookingsCount: number;
  totalServicesCount: number;
}

/**
 * Computes dashboard overview summary stats for a tenant:
 * - today's non-cancelled bookings in the tenant's timezone
 * - next 7 days' non-cancelled bookings in the tenant's timezone
 * - total active services
 *
 * Scoped strictly to tenantId.
 */
export async function getDashboardSummary(
  tenantId: string,
  now: Date = new Date()
): Promise<DashboardSummary> {
  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { timezone: true },
  });

  const timezone = tenant?.timezone ?? "UTC";
  const todayStr = getTenantTodayString(timezone, now);
  const todayStart = localMinuteToUtcDate(todayStr, 0, timezone);
  const todayEnd = localMinuteToUtcDate(todayStr, 1440, timezone);
  const next7DaysEnd = new Date(
    todayStart.getTime() + 7 * 24 * 60 * 60 * 1000
  );

  const [todayBookingsCount, next7DaysBookingsCount, totalServicesCount] =
    await Promise.all([
      db.booking.count({
        where: {
          tenantId,
          startsAt: {
            gte: todayStart,
            lt: todayEnd,
          },
          status: {
            not: BookingStatus.CANCELLED,
          },
        },
      }),
      db.booking.count({
        where: {
          tenantId,
          startsAt: {
            gte: todayStart,
            lt: next7DaysEnd,
          },
          status: {
            not: BookingStatus.CANCELLED,
          },
        },
      }),
      db.service.count({
        where: {
          tenantId,
          active: true,
        },
      }),
    ]);

  return {
    todayBookingsCount,
    next7DaysBookingsCount,
    totalServicesCount,
  };
}


