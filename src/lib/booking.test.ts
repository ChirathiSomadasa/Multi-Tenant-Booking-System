import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import {
  createBooking,
  getBookingByCancelToken,
  cancelBookingByToken,
} from "./booking";
import { loadTestEnvIfPresent } from "./test-env";

loadTestEnvIfPresent();

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)(
  "Booking engine & double-booking protection (src/lib/booking.ts)",
  () => {
    let tenantA: { id: string; slug: string };
    let tenantB: { id: string; slug: string };
    let userA: { id: string; email: string };
    let userB: { id: string; email: string };
    let membershipA: { id: string; tenantId: string };
    let membershipB: { id: string; tenantId: string };
    let serviceA: { id: string; tenantId: string };
    let serviceB: { id: string; tenantId: string };

    // Stable future test date: 2026-06-15 is a Monday (dayOfWeek = 1)
    const testDate = "2026-06-15";
    const testNow = new Date("2026-06-01T00:00:00.000Z");

    beforeAll(async () => {
      const randSuffixA = `${Date.now()}-a-${Math.random().toString(36).slice(2, 7)}`;
      const randSuffixB = `${Date.now()}-b-${Math.random().toString(36).slice(2, 7)}`;

      // 1. Create two separate tenants with UTC timezone
      tenantA = await db.tenant.create({
        data: {
          name: `Booking Salon Alpha ${randSuffixA}`,
          slug: `booking-alpha-${randSuffixA}`,
          timezone: "UTC",
        },
      });

      tenantB = await db.tenant.create({
        data: {
          name: `Booking Salon Beta ${randSuffixB}`,
          slug: `booking-beta-${randSuffixB}`,
          timezone: "UTC",
        },
      });

      // 2. Create users and owner memberships
      userA = await db.user.create({
        data: {
          email: `booking-owner-a-${randSuffixA}@example.com`,
          name: "Owner Alpha",
        },
      });

      userB = await db.user.create({
        data: {
          email: `booking-owner-b-${randSuffixB}@example.com`,
          name: "Owner Beta",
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

      // 3. Create services for both tenants (30 min duration, 0 min buffer)
      serviceA = await db.service.create({
        data: {
          tenantId: tenantA.id,
          name: "Alpha Haircut",
          durationMin: 30,
          bufferMin: 0,
          priceCents: 4500,
          active: true,
        },
      });

      serviceB = await db.service.create({
        data: {
          tenantId: tenantB.id,
          name: "Beta Haircut",
          durationMin: 30,
          bufferMin: 0,
          priceCents: 5000,
          active: true,
        },
      });

      // 4. Configure working hours for Tenant A: Monday 09:00 - 17:00 (540m - 1020m)
      await db.availability.create({
        data: {
          membershipId: membershipA.id,
          dayOfWeek: 1, // Monday
          startMinute: 540,
          endMinute: 1020,
        },
      });

      // Configure working hours for Tenant B: Monday 09:00 - 17:00
      await db.availability.create({
        data: {
          membershipId: membershipB.id,
          dayOfWeek: 1, // Monday
          startMinute: 540,
          endMinute: 1020,
        },
      });
    });

    afterAll(async () => {
      try {
        const tenantIds = [tenantA?.id, tenantB?.id].filter(Boolean) as string[];
        if (tenantIds.length > 0) {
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
        console.error("Cleanup error in booking.test.ts:", err);
      }

      try {
        const userIds = [userA?.id, userB?.id].filter(Boolean) as string[];
        if (userIds.length > 0) {
          await db.user.deleteMany({ where: { id: { in: userIds } } });
        }
      } catch (err) {
        console.error("User cleanup error in booking.test.ts:", err);
      }
    });

    it("two parallel createBooking calls for the same slot give exactly one success", async () => {
      const slotIso = `${testDate}T10:00:00.000Z`;

      // Dispatch two concurrent booking requests for the exact same slot
      const [res1, res2] = await Promise.all([
        createBooking({
          tenantSlug: tenantA.slug,
          serviceId: serviceA.id,
          startsAtISO: slotIso,
          name: "Customer One",
          email: "customer1@example.com",
          phone: "111-222-3333",
          now: testNow,
        }),
        createBooking({
          tenantSlug: tenantA.slug,
          serviceId: serviceA.id,
          startsAtISO: slotIso,
          name: "Customer Two",
          email: "customer2@example.com",
          phone: "444-555-6666",
          now: testNow,
        }),
      ]);

      const successes = [res1, res2].filter((r) => r.ok === true);
      const failures = [res1, res2].filter((r) => r.ok === false);

      expect(successes).toHaveLength(1);
      expect(failures).toHaveLength(1);
      expect(failures[0].ok).toBe(false);
      if (!failures[0].ok) {
        expect(failures[0].reason).toBe("SLOT_TAKEN");
      }
    });

    it("back-to-back bookings are allowed without conflict", async () => {
      // 11:00 to 11:30
      const slot1Iso = `${testDate}T11:00:00.000Z`;
      // 11:30 to 12:00
      const slot2Iso = `${testDate}T11:30:00.000Z`;

      const res1 = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceA.id,
        startsAtISO: slot1Iso,
        name: "Back To Back Client 1",
        email: "b2b1@example.com",
        now: testNow,
      });

      const res2 = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceA.id,
        startsAtISO: slot2Iso,
        name: "Back To Back Client 2",
        email: "b2b2@example.com",
        now: testNow,
      });

      expect(res1.ok).toBe(true);
      expect(res2.ok).toBe(true);

      if (res1.ok && res2.ok) {
        expect(res1.booking.startsAt.toISOString()).toBe(slot1Iso);
        expect(res1.booking.endsAt.toISOString()).toBe(slot2Iso);
        expect(res2.booking.startsAt.toISOString()).toBe(slot2Iso);
      }
    });

    it("a slot outside working hours is rejected", async () => {
      // 08:00 is before working hours (09:00 - 17:00)
      const earlySlotIso = `${testDate}T08:00:00.000Z`;

      const result = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceA.id,
        startsAtISO: earlySlotIso,
        name: "Early Bird",
        email: "early@example.com",
        now: testNow,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.reason).toBe("SLOT_TAKEN");
      }
    });

    it("a service from another tenant is rejected", async () => {
      const slotIso = `${testDate}T14:00:00.000Z`;

      // Try booking Tenant A's business with Tenant B's service ID
      const result = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceB.id,
        startsAtISO: slotIso,
        name: "Intruder Client",
        email: "intruder@example.com",
        now: testNow,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.reason).toBe("SERVICE_NOT_FOUND");
      }
    });

    it("getBookingByCancelToken retrieves booking and tenant details", async () => {
      const slotIso = `${testDate}T15:00:00.000Z`;

      const res = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceA.id,
        startsAtISO: slotIso,
        name: "Token Test User",
        email: "token@example.com",
        phone: "+1555123456",
        now: testNow,
      });

      expect(res.ok).toBe(true);
      if (!res.ok) return;

      const retrieved = await getBookingByCancelToken(
        res.booking.cancelToken,
        tenantA.slug
      );

      expect(retrieved).not.toBeNull();
      expect(retrieved?.id).toBe(res.booking.id);
      expect(retrieved?.tenant.slug).toBe(tenantA.slug);
      expect(retrieved?.customer.name).toBe("Token Test User");
      expect(retrieved?.customer.phone).toBe("+1555123456");
      expect(retrieved?.service.name).toBe("Alpha Haircut");

      // Attempting with wrong tenant slug fails
      const wrongTenant = await getBookingByCancelToken(
        res.booking.cancelToken,
        tenantB.slug
      );
      expect(wrongTenant).toBeNull();
    });

    it("cancelBookingByToken cancels confirmed booking and frees the slot", async () => {
      const slotIso = `${testDate}T15:30:00.000Z`;

      // 1. Create booking
      const bookRes = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceA.id,
        startsAtISO: slotIso,
        name: "Cancel Test User",
        email: "canceltest@example.com",
        now: testNow,
      });

      expect(bookRes.ok).toBe(true);
      if (!bookRes.ok) return;

      const cancelToken = bookRes.booking.cancelToken;

      // 2. Cancel at a time well before 2 hours (e.g. 5 hours before start)
      const fiveHoursBefore = new Date("2026-06-15T10:30:00.000Z");
      const cancelRes = await cancelBookingByToken(
        cancelToken,
        tenantA.slug,
        fiveHoursBefore
      );

      expect(cancelRes.ok).toBe(true);
      if (cancelRes.ok) {
        expect(cancelRes.booking.status).toBe("CANCELLED");
      }

      // 3. Attempting to cancel again returns ALREADY_CANCELLED
      const repeatCancel = await cancelBookingByToken(
        cancelToken,
        tenantA.slug,
        fiveHoursBefore
      );
      expect(repeatCancel.ok).toBe(false);
      if (!repeatCancel.ok) {
        expect(repeatCancel.reason).toBe("ALREADY_CANCELLED");
      }

      // 4. Verify the slot is now free again and can be booked by someone else!
      const rebookRes = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceA.id,
        startsAtISO: slotIso,
        name: "New Client After Cancel",
        email: "newclient@example.com",
        now: testNow,
      });

      expect(rebookRes.ok).toBe(true);
    });

    it("cancelBookingByToken enforces the 2-hour cutoff rule", async () => {
      const slotIso = `${testDate}T16:00:00.000Z`;

      // 1. Create booking for 16:00
      const bookRes = await createBooking({
        tenantSlug: tenantA.slug,
        serviceId: serviceA.id,
        startsAtISO: slotIso,
        name: "Late Cancel User",
        email: "late@example.com",
        now: testNow,
      });

      expect(bookRes.ok).toBe(true);
      if (!bookRes.ok) return;

      const cancelToken = bookRes.booking.cancelToken;

      // 2. Try cancelling at 14:30 (only 1.5 hours before 16:00) -> should be rejected!
      const ninetyMinutesBefore = new Date("2026-06-15T14:30:00.000Z");
      const lateCancelRes = await cancelBookingByToken(
        cancelToken,
        tenantA.slug,
        ninetyMinutesBefore
      );

      expect(lateCancelRes.ok).toBe(false);
      if (!lateCancelRes.ok) {
        expect(lateCancelRes.reason).toBe("TOO_LATE");
      }
    });
  }
);
