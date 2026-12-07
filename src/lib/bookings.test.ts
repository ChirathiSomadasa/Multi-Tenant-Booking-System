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

      describe("10-per-page pagination & clamping", () => {
        let tenantP: { id: string };
        let userPId: string;
        const createdIds: string[] = [];

        beforeAll(async () => {
          const randP = `${Date.now()}-p-${Math.random().toString(36).slice(2, 7)}`;
          tenantP = await db.tenant.create({
            data: {
              name: `Paginated Tenant ${randP}`,
              slug: `paginated-tenant-${randP}`,
              timezone: "Asia/Colombo",
            },
          });

          const userP = await db.user.create({
            data: {
              email: `paginated-owner-${randP}@example.com`,
              name: "Owner P",
            },
          });
          userPId = userP.id;

          const memberP = await db.membership.create({
            data: {
              tenantId: tenantP.id,
              userId: userP.id,
              role: Role.OWNER,
            },
          });

          const serviceP = await db.service.create({
            data: {
              tenantId: tenantP.id,
              name: "Consultation",
              durationMin: 30,
              priceCents: 1500,
            },
          });

          const customerP = await db.customer.create({
            data: {
              tenantId: tenantP.id,
              name: "Customer P",
              email: `cust-p-${randP}@example.com`,
            },
          });

          const baseTime = new Date("2026-10-01T08:00:00Z").getTime();
          const baseUpdated = Date.now() - 60 * 60 * 1000;
          for (let i = 0; i < 13; i++) {
            const startsAt = new Date(baseTime + i * 60 * 60 * 1000);
            const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000);
            const b = await db.booking.create({
              data: {
                tenantId: tenantP.id,
                serviceId: serviceP.id,
                membershipId: memberP.id,
                customerId: customerP.id,
                startsAt,
                endsAt,
                updatedAt: new Date(baseUpdated + i * 1000),
                status: BookingStatus.CONFIRMED,
                cancelToken: `tok-p-${randP}-${i}`,
              },
            });
            createdIds.push(b.id);
          }
        });

        afterAll(async () => {
          if (createdIds.length > 0) {
            await db.booking.deleteMany({ where: { id: { in: createdIds } } });
          }
          if (tenantP?.id) {
            await db.tenant.delete({ where: { id: tenantP.id } });
          }
          if (userPId) {
            await db.user.delete({ where: { id: userPId } });
          }
        });

        it("returns 10 of 13 on page 1 and 3 on page 2 with no overlap", async () => {
          const p1 = await listBookings(
            tenantP.id,
            {},
            { page: 1, pageSize: 10 }
          );
          expect(p1.items).toHaveLength(10);
          expect(p1.total).toBe(13);
          expect(p1.page).toBe(1);
          expect(p1.pageSize).toBe(10);
          expect(p1.totalPages).toBe(2);

          const p2 = await listBookings(
            tenantP.id,
            {},
            { page: 2, pageSize: 10 }
          );
          expect(p2.items).toHaveLength(3);
          expect(p2.total).toBe(13);
          expect(p2.page).toBe(2);
          expect(p2.totalPages).toBe(2);

          const p1Ids = new Set(p1.items.map((b) => b.id));
          for (const row of p2.items) {
            expect(p1Ids.has(row.id)).toBe(false);
          }
          expect(p1Ids.has(bookingB1.id)).toBe(false);
          expect(p2.items.some((b) => b.id === bookingB1.id)).toBe(false);
        });

        it("clamps out-of-range page numbers (< 1 and > totalPages)", async () => {
          const low = await listBookings(
            tenantP.id,
            {},
            { page: -5, pageSize: 10 }
          );
          expect(low.page).toBe(1);
          expect(low.items).toHaveLength(10);
          expect(low.total).toBe(13);

          const high = await listBookings(
            tenantP.id,
            {},
            { page: 99, pageSize: 10 }
          );
          expect(high.page).toBe(2);
          expect(high.items).toHaveLength(3);
          expect(high.total).toBe(13);
        });

        it("never includes another tenant's bookings in items or total", async () => {
          const resultB = await listBookings(
            tenantB.id,
            {},
            { page: 1, pageSize: 10 }
          );
          expect(resultB.total).toBe(1);
          expect(resultB.items).toHaveLength(1);
          expect(resultB.items[0].id).toBe(bookingB1.id);
        });

        it("supports recent (default) and date sorting with consistent totals", async () => {
          const recentPage1 = await listBookings(
            tenantP.id,
            { sort: "recent" },
            { page: 1, pageSize: 10 }
          );
          const datePage1 = await listBookings(
            tenantP.id,
            { sort: "date" },
            { page: 1, pageSize: 10 }
          );

          expect(recentPage1.total).toBe(13);
          expect(recentPage1.totalPages).toBe(2);
          expect(datePage1.total).toBe(13);
          expect(datePage1.totalPages).toBe(2);

          // Most recently updated seeded booking (i=12) is first under "recent"
          expect(recentPage1.items[0].id).toBe(createdIds[12]);
          // Earliest appointment date (i=0) is first under "date"
          expect(datePage1.items[0].id).toBe(createdIds[0]);

          // Updating the oldest booking's status moves it to position 1 in "recent"
          await updateBookingStatus(
            tenantP.id,
            createdIds[0],
            BookingStatus.COMPLETED
          );

          const afterUpdate = await listBookings(
            tenantP.id,
            { sort: "recent" },
            { page: 1, pageSize: 10 }
          );
          expect(afterUpdate.items[0].id).toBe(createdIds[0]);
          expect(afterUpdate.items[0].status).toBe(BookingStatus.COMPLETED);
          expect(afterUpdate.total).toBe(13);
          expect(afterUpdate.totalPages).toBe(2);
          expect(
            afterUpdate.items.some((b) => b.id === bookingB1.id)
          ).toBe(false);
        });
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
