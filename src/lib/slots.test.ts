import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import { getSlotsForDay } from "./slots";
import { loadTestEnvIfPresent } from "./services.test";

loadTestEnvIfPresent();

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)(
  "Slot engine database integration & tenant isolation (src/lib/slots.ts)",
  () => {
    let tenantA: { id: string; slug: string };
    let tenantB: { id: string; slug: string };
    let userA: { id: string; email: string };
    let userB: { id: string; email: string };
    let membershipA: { id: string; tenantId: string };
    let membershipB: { id: string; tenantId: string };
    let serviceA: { id: string; tenantId: string };
    let serviceB: { id: string; tenantId: string };
    let customerA: { id: string };

    // Choose a stable test date in the future: 2026-06-15 (Monday, dayOfWeek = 1)
    const testDate = "2026-06-15";

    beforeAll(async () => {
      const randSuffixA = `${Date.now()}-a-${Math.random().toString(36).slice(2, 7)}`;
      const randSuffixB = `${Date.now()}-b-${Math.random().toString(36).slice(2, 7)}`;

      // 1. Create two separate tenants
      tenantA = await db.tenant.create({
        data: {
          name: `Slot Salon Alpha ${randSuffixA}`,
          slug: `slot-alpha-${randSuffixA}`,
          timezone: "UTC",
        },
      });

      tenantB = await db.tenant.create({
        data: {
          name: `Slot Salon Beta ${randSuffixB}`,
          slug: `slot-beta-${randSuffixB}`,
          timezone: "UTC",
        },
      });

      // 2. Create users and owner memberships
      userA = await db.user.create({
        data: {
          email: `slot-owner-a-${randSuffixA}@example.com`,
          name: "Owner A",
        },
      });

      userB = await db.user.create({
        data: {
          email: `slot-owner-b-${randSuffixB}@example.com`,
          name: "Owner B",
        },
      });

      membershipA = await db.membership.create({
        data: {
          tenantId: tenantA.id,
          userId: userA.id,
          role: "OWNER",
        },
      });

      membershipB = await db.membership.create({
        data: {
          tenantId: tenantB.id,
          userId: userB.id,
          role: "OWNER",
        },
      });

      // 3. Create services
      serviceA = await db.service.create({
        data: {
          tenantId: tenantA.id,
          name: "Standard Haircut",
          durationMin: 30,
          bufferMin: 0,
          priceCents: 3000,
        },
      });

      serviceB = await db.service.create({
        data: {
          tenantId: tenantB.id,
          name: "Luxury Shave",
          durationMin: 45,
          bufferMin: 15,
          priceCents: 4500,
        },
      });

      // 4. Create customer for Tenant A bookings
      customerA = await db.customer.create({
        data: {
          tenantId: tenantA.id,
          name: "Jane Doe",
          email: `jane-${randSuffixA}@example.com`,
        },
      });

      // 5. Set Monday availability for Tenant A: 09:00 - 12:00 (540 - 720)
      await db.availability.create({
        data: {
          membershipId: membershipA.id,
          dayOfWeek: 1, // Monday
          startMinute: 540,
          endMinute: 720,
        },
      });

      // Set Monday availability for Tenant B: 10:00 - 14:00 (600 - 840)
      await db.availability.create({
        data: {
          membershipId: membershipB.id,
          dayOfWeek: 1,
          startMinute: 600,
          endMinute: 840,
        },
      });
    }, 45000);

    afterAll(async () => {
      try {
        if (tenantA?.id || tenantB?.id) {
          const tenantIds = [tenantA?.id, tenantB?.id].filter(Boolean) as string[];
          await db.booking.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.timeOff.deleteMany({
            where: {
              membershipId: {
                in: [membershipA?.id, membershipB?.id].filter(Boolean),
              },
            },
          });
          await db.availability.deleteMany({
            where: {
              membershipId: {
                in: [membershipA?.id, membershipB?.id].filter(Boolean),
              },
            },
          });
          await db.service.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.customer.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.membership.deleteMany({ where: { tenantId: { in: tenantIds } } });
          await db.tenant.deleteMany({ where: { id: { in: tenantIds } } });
        }
      } catch (err) {
        console.error("Cleanup error in slots.test.ts:", err);
      }

      try {
        if (userA?.id || userB?.id) {
          await db.user.deleteMany({
            where: { id: { in: [userA?.id, userB?.id].filter(Boolean) } },
          });
        }
      } catch (err) {
        console.error("Cleanup user error:", err);
      }
    });

    it("returns available slots for a normal day within the owner's availability", async () => {
      const slots = await getSlotsForDay(tenantA.id, serviceA.id, testDate, {
        now: new Date("2026-06-15T00:00:00Z"),
        stepMin: 30,
      });

      // Window is 09:00 - 12:00 UTC, duration 30m, step 30m
      expect(slots.map((s) => s.toISOString())).toEqual([
        "2026-06-15T09:00:00.000Z",
        "2026-06-15T09:30:00.000Z",
        "2026-06-15T10:00:00.000Z",
        "2026-06-15T10:30:00.000Z",
        "2026-06-15T11:00:00.000Z",
        "2026-06-15T11:30:00.000Z",
      ]);
    });

    it("enforces tenant isolation: passing service from another tenant returns empty array", async () => {
      // serviceB belongs to tenantB, attempting to request it via tenantA
      const slots = await getSlotsForDay(tenantA.id, serviceB.id, testDate, {
        now: new Date("2026-06-15T00:00:00Z"),
      });

      expect(slots).toEqual([]);
    });

    it("excludes time taken by CONFIRMED bookings but ignores CANCELLED bookings", async () => {
      // Insert a confirmed booking at 10:00 - 11:00
      const confirmedBooking = await db.booking.create({
        data: {
          tenantId: tenantA.id,
          serviceId: serviceA.id,
          membershipId: membershipA.id,
          customerId: customerA.id,
          startsAt: new Date("2026-06-15T10:00:00Z"),
          endsAt: new Date("2026-06-15T11:00:00Z"),
          status: "CONFIRMED",
        },
      });

      // Insert a CANCELLED booking at 09:00 - 09:30
      const cancelledBooking = await db.booking.create({
        data: {
          tenantId: tenantA.id,
          serviceId: serviceA.id,
          membershipId: membershipA.id,
          customerId: customerA.id,
          startsAt: new Date("2026-06-15T09:00:00Z"),
          endsAt: new Date("2026-06-15T09:30:00Z"),
          status: "CANCELLED",
        },
      });

      const slots = await getSlotsForDay(tenantA.id, serviceA.id, testDate, {
        now: new Date("2026-06-15T00:00:00Z"),
        stepMin: 30,
      });

      // 09:00 should NOT be blocked (cancelled booking does not block)
      // 10:00 and 10:30 should be blocked by confirmed booking
      expect(slots.map((s) => s.toISOString())).toEqual([
        "2026-06-15T09:00:00.000Z",
        "2026-06-15T09:30:00.000Z",
        "2026-06-15T11:00:00.000Z",
        "2026-06-15T11:30:00.000Z",
      ]);

      // Clean up bookings
      await db.booking.deleteMany({
        where: { id: { in: [confirmedBooking.id, cancelledBooking.id] } },
      });
    });

    it("treats TimeOff rows as busy intervals", async () => {
      // Insert TimeOff for membershipA: 11:00 - 12:00
      const timeOff = await db.timeOff.create({
        data: {
          membershipId: membershipA.id,
          startsAt: new Date("2026-06-15T11:00:00Z"),
          endsAt: new Date("2026-06-15T12:00:00Z"),
        },
      });

      const slots = await getSlotsForDay(tenantA.id, serviceA.id, testDate, {
        now: new Date("2026-06-15T00:00:00Z"),
        stepMin: 30,
      });

      // 11:00 and 11:30 are blocked by TimeOff
      expect(slots.map((s) => s.toISOString())).toEqual([
        "2026-06-15T09:00:00.000Z",
        "2026-06-15T09:30:00.000Z",
        "2026-06-15T10:00:00.000Z",
        "2026-06-15T10:30:00.000Z",
      ]);

      await db.timeOff.delete({ where: { id: timeOff.id } });
    });

    it("returns empty array for days where the owner has no configured hours", async () => {
      // 2026-06-21 is Sunday (dayOfWeek = 0), which has no availability rows
      const slots = await getSlotsForDay(tenantA.id, serviceA.id, "2026-06-21", {
        now: new Date("2026-06-21T00:00:00Z"),
      });

      expect(slots).toEqual([]);
    });

    it("returns empty array for inactive service", async () => {
      // Soft-delete serviceA
      await db.service.update({
        where: { id: serviceA.id },
        data: { active: false },
      });

      const slots = await getSlotsForDay(tenantA.id, serviceA.id, testDate, {
        now: new Date("2026-06-15T00:00:00Z"),
      });

      expect(slots).toEqual([]);

      // Restore active
      await db.service.update({
        where: { id: serviceA.id },
        data: { active: true },
      });
    });
  }
);
