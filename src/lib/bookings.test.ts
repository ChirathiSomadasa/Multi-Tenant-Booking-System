import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import {
  listBookings,
  updateBookingStatus,
  getDashboardSummary,
  formatBookingDateTime,
} from "./bookings";
import { BookingStatus, Role } from "../../prisma/generated/client";
import { loadTestEnvIfPresent } from "./test-env";

loadTestEnvIfPresent();

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)(
  "Bookings management & tenant isolation (src/lib/bookings.ts)",
  () => {
    let tenantA: { id: string; slug: string; timezone: string };
    let tenantB: { id: string; slug: string; timezone: string };
    let userA: { id: string; email: string };
    let userB: { id: string; email: string };
    let membershipA: { id: string; tenantId: string };
    let membershipB: { id: string; tenantId: string };
    let serviceA: { id: string; tenantId: string };
    let serviceB: { id: string; tenantId: string };
    let customerA: { id: string; tenantId: string };
    let customerB: { id: string; tenantId: string };
    let bookingA1: { id: string; tenantId: string };
    let bookingA2: { id: string; tenantId: string };
    let bookingB1: { id: string; tenantId: string };

    beforeAll(async () => {
      const randA = `${Date.now()}-a-${Math.random().toString(36).slice(2, 7)}`;
      const randB = `${Date.now()}-b-${Math.random().toString(36).slice(2, 7)}`;

      // 1. Create two separate tenants
      tenantA = await db.tenant.create({
        data: {
          name: `Dashboard Tenant A ${randA}`,
          slug: `dash-tenant-a-${randA}`,
          timezone: "UTC",
        },
      });

      tenantB = await db.tenant.create({
        data: {
          name: `Dashboard Tenant B ${randB}`,
          slug: `dash-tenant-b-${randB}`,
          timezone: "UTC",
        },
      });

      // 2. Create users and memberships
      userA = await db.user.create({
        data: {
          email: `dash-owner-a-${randA}@example.com`,
          name: "Owner A",
        },
      });

      userB = await db.user.create({
        data: {
          email: `dash-owner-b-${randB}@example.com`,
          name: "Owner B",
        },
      });

      membershipA = await db.membership.create({
        data: {
          userId: userA.id,
          tenantId: tenantA.id,
          role: Role.OWNER,
        },
      });

      membershipB = await db.membership.create({
        data: {
          userId: userB.id,
          tenantId: tenantB.id,
          role: Role.OWNER,
        },
      });

      // 3. Create services
      serviceA = await db.service.create({
        data: {
          tenantId: tenantA.id,
          name: "Service A",
          durationMin: 30,
          bufferMin: 0,
          priceCents: 3000,
          active: true,
        },
      });

      serviceB = await db.service.create({
        data: {
          tenantId: tenantB.id,
          name: "Service B",
          durationMin: 45,
          bufferMin: 15,
          priceCents: 4500,
          active: true,
        },
      });

      // 4. Create customers
      customerA = await db.customer.create({
        data: {
          tenantId: tenantA.id,
          name: "Customer A",
          email: `customer-a-${randA}@example.com`,
          phone: "+1234567890",
        },
      });

      customerB = await db.customer.create({
        data: {
          tenantId: tenantB.id,
          name: "Customer B",
          email: `customer-b-${randB}@example.com`,
          phone: "+1987654321",
        },
      });

      // 5. Create test bookings
      const baseNow = new Date();
      // Booking A1: in 2 days (upcoming, CONFIRMED)
      bookingA1 = await db.booking.create({
        data: {
          tenantId: tenantA.id,
          serviceId: serviceA.id,
          membershipId: membershipA.id,
          customerId: customerA.id,
          startsAt: new Date(baseNow.getTime() + 2 * 24 * 60 * 60 * 1000),
          endsAt: new Date(baseNow.getTime() + 2 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
          status: BookingStatus.CONFIRMED,
        },
      });

      // Booking A2: in 4 days (upcoming, CANCELLED)
      bookingA2 = await db.booking.create({
        data: {
          tenantId: tenantA.id,
          serviceId: serviceA.id,
          membershipId: membershipA.id,
          customerId: customerA.id,
          startsAt: new Date(baseNow.getTime() + 4 * 24 * 60 * 60 * 1000),
          endsAt: new Date(baseNow.getTime() + 4 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000),
          status: BookingStatus.CANCELLED,
        },
      });

      // Booking B1: for Tenant B
      bookingB1 = await db.booking.create({
        data: {
          tenantId: tenantB.id,
          serviceId: serviceB.id,
          membershipId: membershipB.id,
          customerId: customerB.id,
          startsAt: new Date(baseNow.getTime() + 3 * 24 * 60 * 60 * 1000),
          endsAt: new Date(baseNow.getTime() + 3 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000),
          status: BookingStatus.CONFIRMED,
        },
      });
    });

    afterAll(async () => {
      try {
        const tenantIds = [tenantA?.id, tenantB?.id].filter(Boolean) as string[];
        if (tenantIds.length > 0) {
          await db.booking.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.service.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.customer.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.membership.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.tenant.deleteMany({ where: { id: { in: tenantIds } } });
        }
      } catch (err) {
        console.error("Cleanup error in bookings.test.ts:", err);
      }

      try {
        const userIds = [userA?.id, userB?.id].filter(Boolean) as string[];
        if (userIds.length > 0) {
          await db.user.deleteMany({ where: { id: { in: userIds } } });
        }
      } catch (err) {
        console.error("User cleanup error in bookings.test.ts:", err);
      }
    });

    describe("listBookings", () => {
      it("strictly isolates bookings by tenantId: Tenant A cannot see Tenant B's bookings", async () => {
        const resultA = await listBookings(tenantA.id);
        const idsA = resultA.bookings.map((b) => b.id);

        expect(idsA).toContain(bookingA1.id);
        expect(idsA).toContain(bookingA2.id);
        expect(idsA).not.toContain(bookingB1.id);

        const resultB = await listBookings(tenantB.id);
        const idsB = resultB.bookings.map((b) => b.id);

        expect(idsB).toContain(bookingB1.id);
        expect(idsB).not.toContain(bookingA1.id);
        expect(idsB).not.toContain(bookingA2.id);
      });

      it("filters bookings by status correctly", async () => {
        const confirmedOnly = await listBookings(tenantA.id, {
          status: BookingStatus.CONFIRMED,
        });
        const confirmedIds = confirmedOnly.bookings.map((b) => b.id);
        expect(confirmedIds).toContain(bookingA1.id);
        expect(confirmedIds).not.toContain(bookingA2.id);

        const cancelledOnly = await listBookings(tenantA.id, {
          status: BookingStatus.CANCELLED,
        });
        const cancelledIds = cancelledOnly.bookings.map((b) => b.id);
        expect(cancelledIds).toContain(bookingA2.id);
        expect(cancelledIds).not.toContain(bookingA1.id);
      });

      it("supports pagination correctly", async () => {
        const page1 = await listBookings(tenantA.id, { page: 1, pageSize: 1 });
        expect(page1.bookings.length).toBe(1);
        expect(page1.totalCount).toBe(2);
        expect(page1.totalPages).toBe(2);
        expect(page1.page).toBe(1);

        const page2 = await listBookings(tenantA.id, { page: 2, pageSize: 1 });
        expect(page2.bookings.length).toBe(1);
        expect(page2.page).toBe(2);
        expect(page1.bookings[0].id).not.toBe(page2.bookings[0].id);
      });
    });

    describe("updateBookingStatus", () => {
      it("strictly enforces tenant isolation: Tenant A cannot update Tenant B's booking", async () => {
        const unauthorizedAttempt = await updateBookingStatus(
          tenantA.id,
          bookingB1.id,
          BookingStatus.CANCELLED
        );

        // Must return null
        expect(unauthorizedAttempt).toBeNull();

        // Verification in database: Booking B's status must remain unchanged (CONFIRMED)
        const freshBookingB = await db.booking.findUnique({
          where: { id: bookingB1.id },
        });
        expect(freshBookingB?.status).toBe(BookingStatus.CONFIRMED);
      });

      it("allows updating own tenant's booking status to COMPLETED", async () => {
        const updated = await updateBookingStatus(
          tenantA.id,
          bookingA1.id,
          BookingStatus.COMPLETED
        );

        expect(updated).not.toBeNull();
        expect(updated?.id).toBe(bookingA1.id);
        expect(updated?.status).toBe(BookingStatus.COMPLETED);

        const inDb = await db.booking.findUnique({
          where: { id: bookingA1.id },
        });
        expect(inDb?.status).toBe(BookingStatus.COMPLETED);
      });

      it("allows updating own tenant's booking status to NO_SHOW", async () => {
        const updated = await updateBookingStatus(
          tenantA.id,
          bookingA1.id,
          BookingStatus.NO_SHOW
        );

        expect(updated).not.toBeNull();
        expect(updated?.status).toBe(BookingStatus.NO_SHOW);
      });

      it("returns null for non-existent booking ID", async () => {
        const nonExistent = await updateBookingStatus(
          tenantA.id,
          "non-existent-id-12345",
          BookingStatus.CANCELLED
        );
        expect(nonExistent).toBeNull();
      });
    });

    describe("getDashboardSummary", () => {
      it("computes dashboard summary metrics strictly scoped to tenant", async () => {
        const summaryA = await getDashboardSummary(tenantA.id);
        const summaryB = await getDashboardSummary(tenantB.id);

        expect(typeof summaryA.todayBookingsCount).toBe("number");
        expect(typeof summaryA.next7DaysBookingsCount).toBe("number");
        expect(summaryA.totalServicesCount).toBe(1);

        expect(typeof summaryB.todayBookingsCount).toBe("number");
        expect(typeof summaryB.next7DaysBookingsCount).toBe("number");
        expect(summaryB.totalServicesCount).toBe(1);
      });
    });

    describe("formatBookingDateTime", () => {
      it("formats date and time accurately in tenant timezone", () => {
        const start = new Date("2026-06-15T14:30:00.000Z");
        const end = new Date("2026-06-15T15:00:00.000Z");
        const formatted = formatBookingDateTime(start, end, "UTC");

        expect(formatted.dateStr).toContain("2026");
        expect(formatted.dateStr).toContain("Jun");
        expect(formatted.dateStr).toContain("15");
        expect(formatted.timeStr).toContain("2:30");
        expect(formatted.timeStr).toContain("3:00");
      });
    });
  }
);
