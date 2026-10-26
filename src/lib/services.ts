import { db } from "@/lib/db";
import type { Service } from "@/../prisma/generated/client";

export interface CreateServiceData {
  name: string;
  durationMin: number;
  bufferMin?: number;
  priceCents: number;
}

export interface UpdateServiceData {
  name?: string;
  durationMin?: number;
  bufferMin?: number;
  priceCents?: number;
  active?: boolean;
}

/**
 * List services belonging to a specific tenant.
 *
 * @param tenantId The ID of the tenant whose services to retrieve.
 * @param includeInactive When true, includes soft-deleted/inactive services (default: false).
 * @returns Array of services for the tenant, ordered alphabetically by name.
 */
export async function listServices(
  tenantId: string,
  includeInactive: boolean = false
): Promise<Service[]> {
  return await db.service.findMany({
    where: {
      tenantId,
      ...(includeInactive ? {} : { active: true }),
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

/**
 * Create a new service scoped strictly to the specified tenant.
 *
 * @param tenantId The ID of the tenant creating the service.
 * @param data Service creation attributes (name, durationMin, bufferMin, priceCents).
 * @returns The newly created Service.
 */
export async function createService(
  tenantId: string,
  data: CreateServiceData
): Promise<Service> {
  return await db.service.create({
    data: {
      tenantId,
      name: data.name.trim(),
      durationMin: data.durationMin,
      bufferMin: data.bufferMin ?? 0,
      priceCents: data.priceCents,
      active: true,
    },
  });
}

/**
 * Update an existing service scoped to the specified tenant.
 *
 * Must filter by BOTH id and tenantId. If the service does not exist or belongs
 * to another tenant, this returns null without performing any mutation.
 *
 * @param tenantId The ID of the requesting tenant.
 * @param id The ID of the service to update.
 * @param data The service fields to update.
 * @returns The updated service, or null if not found or unauthorized.
 */
export async function updateService(
  tenantId: string,
  id: string,
  data: UpdateServiceData
): Promise<Service | null> {
  const existing = await db.service.findFirst({
    where: {
      id,
      tenantId,
    },
  });

  if (!existing) {
    return null;
  }

  return await db.service.update({
    where: { id: existing.id },
    data: {
      ...(data.name !== undefined && { name: data.name.trim() }),
      ...(data.durationMin !== undefined && { durationMin: data.durationMin }),
      ...(data.bufferMin !== undefined && { bufferMin: data.bufferMin }),
      ...(data.priceCents !== undefined && { priceCents: data.priceCents }),
      ...(data.active !== undefined && { active: data.active }),
    },
  });
}

/**
 * Soft-delete a service scoped to the specified tenant by marking it inactive (`active = false`).
 *
 * Since Booking.serviceId is onDelete Restrict, services are never hard-deleted from
 * the database to protect past booking records and audit history.
 *
 * Must filter by BOTH id and tenantId. If the service belongs to another tenant,
 * this returns null and makes NO change.
 *
 * @param tenantId The ID of the requesting tenant.
 * @param id The ID of the service to soft-delete.
 * @returns The updated inactive service, or null if not found or unauthorized.
 */
export async function deleteService(
  tenantId: string,
  id: string
): Promise<Service | null> {
  const existing = await db.service.findFirst({
    where: {
      id,
      tenantId,
    },
  });

  if (!existing) {
    return null;
  }

  return await db.service.update({
    where: { id: existing.id },
    data: {
      active: false,
    },
  });
}
