import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";

const hasDb = Boolean(process.env.DATABASE_URL);

describe("Prisma database connection & schema", () => {
  it.skipIf(!hasDb)(
    "connects to the Neon Postgres database successfully",
    async () => {
      const result = await prisma.$queryRaw<
        Array<{ connected: number }>
      >`SELECT 1 as connected`;
      expect(result).toBeDefined();
      expect(result.length).toBeGreaterThan(0);
      expect(Number(result[0].connected)).toBe(1);
    },
    40000
  );

  it.skipIf(!hasDb)(
    "can query all core domain tables in Neon Postgres",
    async () => {
      const [
        tenants,
        users,
        memberships,
        services,
        availabilities,
        timeOffs,
        customers,
        bookings,
      ] = await Promise.all([
        prisma.tenant.findMany(),
        prisma.user.findMany(),
        prisma.membership.findMany(),
        prisma.service.findMany(),
        prisma.availability.findMany(),
        prisma.timeOff.findMany(),
        prisma.customer.findMany(),
        prisma.booking.findMany(),
      ]);

      expect(Array.isArray(tenants)).toBe(true);
      expect(Array.isArray(users)).toBe(true);
      expect(Array.isArray(memberships)).toBe(true);
      expect(Array.isArray(services)).toBe(true);
      expect(Array.isArray(availabilities)).toBe(true);
      expect(Array.isArray(timeOffs)).toBe(true);
      expect(Array.isArray(customers)).toBe(true);
      expect(Array.isArray(bookings)).toBe(true);
    },
    40000
  );
});
