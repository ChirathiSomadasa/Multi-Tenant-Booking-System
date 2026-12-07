import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { BookingStatus, Role } from "../../prisma/generated/client";
import { loadTestEnvIfPresent } from "./test-env";

loadTestEnvIfPresent();

const hasDb = Boolean(process.env.DATABASE_URL);

// Mock Next.js cache revalidation and session lookup so Server Actions run against real DB
const mockRequireSession = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/session", () => ({
  requireSession: () => mockRequireSession(),
}));

import {
  updateServiceAction,
  deleteServiceAction,
} from "@/app/actions/services";
import { listBookings } from "@/lib/bookings";
import { requireTenantMember } from "@/lib/tenant";

describe.skipIf(!hasDb)(
  "Cross-tenant security isolation for actions & queries",
  () => {
    let tenantA: { id: string; slug: string };
    let tenantB: { id: string; slug: string };
    let userA: { id: string; email: string };
    let userB: { id: string; email: string };
    let membershipB: { id: string };
    let serviceB: { id: string; name: string };
    let customerB: { id: string };
    let bookingB: { id: string };

    beforeAll(async () => {
      const rand = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      tenantA = await db.tenant.create({
        data: {
          name: `Sec Tenant A ${rand}`,
          slug: `sec-a-${rand}`,
          timezone: "UTC",
        },
      });

      tenantB = await db.tenant.create({
        data: {
          name: `Sec Tenant B ${rand}`,
          slug: `sec-b-${rand}`,
          timezone: "UTC",
        },
      });

      userA = await db.user.create({
        data: {
          email: `sec-user-a-${rand}@example.com`,
          name: "Security Owner A",
        },
      });

      userB = await db.user.create({
        data: {
          email: `sec-user-b-${rand}@example.com`,
          name: "Security Owner B",
        },
      });

      await db.membership.create({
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

      serviceB = await db.service.create({
        data: {
          tenantId: tenantB.id,
          name: "Tenant B Private Service",
          durationMin: 45,
          bufferMin: 0,
          priceCents: 6000,
          active: true,
        },
      });

      customerB = await db.customer.create({
        data: {
          tenantId: tenantB.id,
          name: "Tenant B Customer",
          email: `sec-cust-b-${rand}@example.com`,
        },
      });

      const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
      bookingB = await db.booking.create({
        data: {
          tenantId: tenantB.id,
          serviceId: serviceB.id,
          membershipId: membershipB.id,
          customerId: customerB.id,
          startsAt: start,
          endsAt: new Date(start.getTime() + 45 * 60 * 1000),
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
          await db.membership.deleteMany({
            where: { tenantId: { in: tenantIds } },
          });
          await db.tenant.deleteMany({ where: { id: { in: tenantIds } } });
        }
        const userIds = [userA?.id, userB?.id].filter(Boolean) as string[];
        if (userIds.length > 0) {
          await db.user.deleteMany({ where: { id: { in: userIds } } });
        }
      } catch (err) {
        console.error("Cleanup error in security-isolation.test.ts:", err);
      }
    });

    beforeEach(() => {
      mockRequireSession.mockResolvedValue({
        user: { id: userA.id, email: userA.email },
      });
    });

    it("Tenant A user cannot update Tenant B's service via updateServiceAction", async () => {
      const result = await updateServiceAction({
        id: serviceB.id,
        name: "Hacked Name",
        durationMin: 15,
        bufferMin: 0,
        price: 1,
      });

      expect(result.success).toBe(false);
      expect(result.errors?.general?.[0]).toMatch(/not found or unauthorized/i);

      const unchanged = await db.service.findUnique({
        where: { id: serviceB.id },
      });
      expect(unchanged?.name).toBe("Tenant B Private Service");
      expect(unchanged?.priceCents).toBe(6000);
    });

    it("Tenant A user cannot delete Tenant B's service via deleteServiceAction", async () => {
      const result = await deleteServiceAction(serviceB.id);

      expect(result.success).toBe(false);
      expect(result.errors?.general?.[0]).toMatch(/not found or unauthorized/i);

      const unchanged = await db.service.findUnique({
        where: { id: serviceB.id },
      });
      expect(unchanged?.active).toBe(true);
    });

    it("Tenant A user cannot list Tenant B's bookings", async () => {
      const ctx = await requireTenantMember();
      expect(ctx.tenantId).toBe(tenantA.id);

      const bookingsForA = await listBookings(ctx.tenantId);
      const ids = bookingsForA.bookings.map((b) => b.id);
      expect(ids).not.toContain(bookingB.id);
    });
  }
);
