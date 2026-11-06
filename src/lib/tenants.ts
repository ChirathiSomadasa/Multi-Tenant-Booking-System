import { db } from "@/lib/db";
import type { Tenant } from "../../prisma/generated/client";

/**
 * Retrieves a tenant by its unique public URL slug.
 * Case-insensitive lookup (slugs are stored as lowercase).
 *
 * @param slug - The tenant's URL slug (e.g. "demo-salon").
 * @returns The matching Tenant record, or null if not found.
 */
export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  if (!slug || typeof slug !== "string") {
    return null;
  }

  const normalized = slug.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  return db.tenant.findUnique({
    where: { slug: normalized },
  });
}
