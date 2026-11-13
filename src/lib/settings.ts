import { db } from "@/lib/db";
import type { Availability, Tenant } from "../../prisma/generated/client";

/**
 * Updates the workspace name and timezone for a given tenant.
 * Note: Workspace slug is immutable once created.
 *
 * @param tenantId - The authenticated tenant ID.
 * @param data - The new name and IANA timezone.
 * @returns The updated Tenant record.
 */
export async function updateWorkspaceSettings(
  tenantId: string,
  data: { name: string; timezone: string }
): Promise<Tenant> {
  return db.tenant.update({
    where: { id: tenantId },
    data: {
      name: data.name,
      timezone: data.timezone,
    },
  });
}

/**
 * Retrieves the weekly availability schedule for a member.
 * Strictly scopes by both membershipId and tenantId to guarantee tenant isolation.
 *
 * @param tenantId - The tenant ID.
 * @param membershipId - The member's ID.
 * @returns Array of Availability records ordered by weekday and start minute.
 */
export async function getMemberAvailability(
  tenantId: string,
  membershipId: string
): Promise<Availability[]> {
  return db.availability.findMany({
    where: {
      membershipId,
      membership: {
        tenantId,
      },
    },
    orderBy: [
      { dayOfWeek: "asc" },
      { startMinute: "asc" },
    ],
  });
}

/**
 * Atomically replaces all weekly availability time ranges for a member within a transaction.
 *
 * @param tenantId - The tenant ID.
 * @param membershipId - The member's ID.
 * @param ranges - The new set of weekday ranges (0-6, startMinute, endMinute).
 * @returns The newly saved Availability records.
 * @throws Error if the membership does not belong to the given tenant.
 */
export async function saveMemberAvailability(
  tenantId: string,
  membershipId: string,
  ranges: { dayOfWeek: number; startMinute: number; endMinute: number }[]
): Promise<Availability[]> {
  return db.$transaction(
    async (tx) => {
      // 1. Verify membership belongs to this tenant
      const membership = await tx.membership.findFirst({
        where: {
          id: membershipId,
          tenantId,
        },
      });

      if (!membership) {
        throw new Error("Membership not found for this tenant");
      }

      // 2. Remove all previous availability for this member
      await tx.availability.deleteMany({
        where: { membershipId },
      });

      // 3. Insert the new ranges if provided
      if (ranges.length > 0) {
        await tx.availability.createMany({
          data: ranges.map((r) => ({
            membershipId,
            dayOfWeek: r.dayOfWeek,
            startMinute: r.startMinute,
            endMinute: r.endMinute,
          })),
        });
      }

      // 4. Return the fresh availability schedule
      return tx.availability.findMany({
        where: { membershipId },
        orderBy: [
          { dayOfWeek: "asc" },
          { startMinute: "asc" },
        ],
      });
    },
    { maxWait: 15000, timeout: 30000 }
  );
}
