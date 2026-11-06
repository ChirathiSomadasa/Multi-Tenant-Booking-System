import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import { getTenantBySlug } from "./tenants";
import { loadTestEnvIfPresent } from "./test-env";

loadTestEnvIfPresent();

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("Tenant lookup by slug (src/lib/tenants.ts)", () => {
  let createdTenant: { id: string; slug: string; name: string };

  beforeAll(async () => {
    const randSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    createdTenant = await db.tenant.create({
      data: {
        name: `Public Salon ${randSuffix}`,
        slug: `public-salon-${randSuffix}`,
        timezone: "Asia/Colombo",
      },
    });
  }, 30000);

  afterAll(async () => {
    if (createdTenant?.id) {
      await db.tenant.deleteMany({
        where: { id: createdTenant.id },
      });
    }
  });

  it("finds a tenant by exact slug", async () => {
    const found = await getTenantBySlug(createdTenant.slug);
    expect(found).not.toBeNull();
    expect(found?.id).toBe(createdTenant.id);
    expect(found?.name).toBe(createdTenant.name);
  });

  it("finds a tenant case-insensitively", async () => {
    const upperSlug = createdTenant.slug.toUpperCase();
    const found = await getTenantBySlug(upperSlug);
    expect(found).not.toBeNull();
    expect(found?.id).toBe(createdTenant.id);
  });

  it("returns null for non-existent slug", async () => {
    const found = await getTenantBySlug("completely-non-existent-slug-123456");
    expect(found).toBeNull();
  });

  it("returns null for empty or whitespace slug", async () => {
    expect(await getTenantBySlug("")).toBeNull();
    expect(await getTenantBySlug("   ")).toBeNull();
  });
});
