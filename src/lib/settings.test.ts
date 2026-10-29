import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import {
  updateWorkspaceSettings,
  getMemberAvailability,
  saveMemberAvailability,
} from "./settings";
import { loadTestEnvIfPresent } from "./services.test";

loadTestEnvIfPresent();

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)(
  "Tenant isolation and settings management (src/lib/settings.ts)",
  () => {
    let tenantA: { id: string; slug: string };
    let tenantB: { id: string; slug: string };
    let userA: { id: string; email: string };
    let userB: { id: string; email: string };
    let membershipA: { id: string; tenantId: string; userId: string };
    let membershipB: { id: string; tenantId: string; userId: string };

    beforeAll(async () => {
      const randSuffixA = `${Date.now()}-a-${Math.random().toString(36).slice(2, 7)}`;
      const randSuffixB = `${Date.now()}-b-${Math.random().toString(36).slice(2, 7)}`;

      tenantA = await db.tenant.create({
        data: {
          name: `Studio Alpha ${randSuffixA}`,
          slug: `studio-alpha-${randSuffixA}`,
          timezone: "Asia/Colombo",
        },
      });

      tenantB = await db.tenant.create({
        data: {
          name: `Studio Beta ${randSuffixB}`,
          slug: `studio-beta-${randSuffixB}`,
          timezone: "America/New_York",
        },
      });

      userA = await db.user.create({
        data: {
          email: `owner-alpha-${randSuffixA}@example.com`,
          name: "Owner Alpha",
        },
      });

      userB = await db.user.create({
        data: {
          email: `owner-beta-${randSuffixB}@example.com`,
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
    }, 45000);

    afterAll(async () => {
      try {
        if (membershipA?.id || membershipB?.id) {
          await db.availability.deleteMany({
            where: {
              membershipId: {
                in: [membershipA?.id, membershipB?.id].filter(Boolean),
              },
            },
          });
          await db.membership.deleteMany({
            where: {
              id: {
                in: [membershipA?.id, membershipB?.id].filter(Boolean),
              },
            },
          });
        }
      } catch (err) {
        console.error("Cleanup memberships error:", err);
      }

      try {
        if (userA?.id || userB?.id) {
          await db.user.deleteMany({
            where: {
              id: {
                in: [userA?.id, userB?.id].filter(Boolean),
              },
            },
          });
        }
      } catch (err) {
        console.error("Cleanup users error:", err);
      }

      try {
        if (tenantA?.id || tenantB?.id) {
          await db.tenant.deleteMany({
            where: {
              id: {
                in: [tenantA?.id, tenantB?.id].filter(Boolean),
              },
            },
          });
        }
      } catch (err) {
        console.error("Cleanup tenants error:", err);
      }
    });

    describe("updateWorkspaceSettings", () => {
      it("updates workspace name and timezone for the given tenant", async () => {
        const updated = await updateWorkspaceSettings(tenantA.id, {
          name: "Updated Studio Alpha",
          timezone: "Europe/London",
        });

        expect(updated.name).toBe("Updated Studio Alpha");
        expect(updated.timezone).toBe("Europe/London");

        // Verify tenant B is unchanged
        const fetchedB = await db.tenant.findUnique({
          where: { id: tenantB.id },
        });
        expect(fetchedB?.name).toContain("Studio Beta");
        expect(fetchedB?.timezone).toBe("America/New_York");
      });
    });

    describe("saveMemberAvailability & getMemberAvailability", () => {
      it("starts with no hours for a new workspace", async () => {
        const initial = await getMemberAvailability(tenantA.id, membershipA.id);
        expect(initial).toEqual([]);
      });

      it("saves and replaces weekly availability in an atomic transaction", async () => {
        const ranges = [
          { dayOfWeek: 1, startMinute: 540, endMinute: 1020 }, // Mon 09:00 - 17:00
          { dayOfWeek: 2, startMinute: 540, endMinute: 720 },  // Tue 09:00 - 12:00
          { dayOfWeek: 2, startMinute: 780, endMinute: 1020 }, // Tue 13:00 - 17:00
        ];

        const saved = await saveMemberAvailability(
          tenantA.id,
          membershipA.id,
          ranges
        );

        expect(saved).toHaveLength(3);
        expect(saved[0].dayOfWeek).toBe(1);
        expect(saved[0].startMinute).toBe(540);
        expect(saved[0].endMinute).toBe(1020);

        const fetched = await getMemberAvailability(tenantA.id, membershipA.id);
        expect(fetched).toHaveLength(3);

        // Replace with new schedule (e.g. only Wednesday)
        const updated = await saveMemberAvailability(
          tenantA.id,
          membershipA.id,
          [{ dayOfWeek: 3, startMinute: 600, endMinute: 900 }]
        );

        expect(updated).toHaveLength(1);
        expect(updated[0].dayOfWeek).toBe(3);
      });

      it("enforces tenant isolation: Tenant A cannot save availability for Tenant B's membership", async () => {
        await expect(
          saveMemberAvailability(tenantA.id, membershipB.id, [
            { dayOfWeek: 1, startMinute: 540, endMinute: 1020 },
          ])
        ).rejects.toThrow("Membership not found for this tenant");
      });

      it("enforces tenant isolation: Tenant A cannot query availability for Tenant B's membership", async () => {
        // Set availability for B
        await saveMemberAvailability(tenantB.id, membershipB.id, [
          { dayOfWeek: 4, startMinute: 540, endMinute: 1020 },
        ]);

        // Attempt to query B's membership using tenantA's ID
        const result = await getMemberAvailability(tenantA.id, membershipB.id);
        expect(result).toHaveLength(0);
      });
    });
  }
);
