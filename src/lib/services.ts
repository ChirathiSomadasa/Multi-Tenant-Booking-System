import { db } from "@/lib/db";
import type { Service } from "@/../prisma/generated/client";

/**
 * List all services belonging to a specific tenant.
 *
 * @param tenantId The ID of the tenant whose services to retrieve.
 * @returns Array of services for the tenant.
 */
export async function listServices(tenantId: string): Promise<Service[]> {
  return await db.service.findMany({
    where: {
      tenantId,
    },
    orderBy: {
      name: "asc",
    },
  });
}

/**
 * Retrieve a specific service by ID, scoped strictly to the given tenant.
 *
 * Filtering by BOTH id and tenantId ensures strict multi-tenant isolation (preventing IDOR).
 * If the service belongs to another tenant or does not exist, this returns null.
 *
 * @param tenantId The ID of the requesting tenant.
 * @param id The ID of the service to look up.
 * @returns The matching service, or null if not found or unauthorized.
 */
export async function getServiceById(
  tenantId: string,
  id: string
): Promise<Service | null> {
  return await db.service.findFirst({
    where: {
      id,
      tenantId,
    },
  });
}
