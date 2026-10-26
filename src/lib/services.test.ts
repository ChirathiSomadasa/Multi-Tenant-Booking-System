import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import {
  listServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from "@/lib/services";

/**
 * Load test settings from .env.test if present.
 * Security notice: Env values are never printed, logged, or exposed in error messages.
 */
export function loadTestEnvIfPresent(
  filePath: string = path.resolve(process.cwd(), ".env.test")
) {
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        process.env[key] = val;
      }
    }
  }
}

// Initial load of .env.test if present
loadTestEnvIfPresent();

const hasDb = Boolean(process.env.DATABASE_URL);

describe(".env.test configuration loader", () => {
  it("loads test settings from .env.test if present without logging values", () => {
    const testKey = `TEST_SETTING_${Date.now()}`;
    const dummyEnvTestPath = path.resolve(
      process.cwd(),
      `.env.test.tmp.${Date.now()}`
    );

    try {
      fs.writeFileSync(dummyEnvTestPath, `${testKey}=active_test_value\n`);
      loadTestEnvIfPresent(dummyEnvTestPath);
      expect(process.env[testKey]).toBe("active_test_value");
    } finally {
      delete process.env[testKey];
      if (fs.existsSync(dummyEnvTestPath)) {
        fs.unlinkSync(dummyEnvTestPath);
      }
    }
  });

  it("handles missing .env.test gracefully without throwing", () => {
    expect(() =>
      loadTestEnvIfPresent(
        path.resolve(process.cwd(), ".non-existent-env-file-12345")
      )
    ).not.toThrow();
  });
});

describe.skipIf(!hasDb)(
  "Tenant isolation for services (src/lib/services.ts)",
  () => {
    let tenantA: { id: string; slug: string };
    let tenantB: { id: string; slug: string };
    let serviceA: { id: string; tenantId: string; name: string };
    let serviceB: { id: string; tenantId: string; name: string };

    beforeAll(async () => {
      const randSuffixA = `${Date.now()}-a-${Math.random().toString(36).slice(2, 7)}`;
      const randSuffixB = `${Date.now()}-b-${Math.random().toString(36).slice(2, 7)}`;

      tenantA = await db.tenant.create({
        data: {
          name: `Salon Alpha ${randSuffixA}`,
          slug: `salon-alpha-${randSuffixA}`,
          timezone: "Asia/Colombo",
        },
      });

      tenantB = await db.tenant.create({
        data: {
          name: `Salon Beta ${randSuffixB}`,
          slug: `salon-beta-${randSuffixB}`,
          timezone: "Asia/Colombo",
        },
      });

      serviceA = await db.service.create({
        data: {
          tenantId: tenantA.id,
          name: "Haircut & Styling",
          durationMin: 45,
          bufferMin: 15,
          priceCents: 3500,
        },
      });

      serviceB = await db.service.create({
        data: {
          tenantId: tenantB.id,
          name: "Beard Trim & Shave",
          durationMin: 30,
          bufferMin: 10,
          priceCents: 2000,
        },
      });
    }, 45000);

    afterAll(async () => {
      // Clean up created services and tenants
      try {
        if (serviceA?.id || serviceB?.id) {
          const serviceIds = [serviceA?.id, serviceB?.id].filter(
            Boolean
          ) as string[];
          await db.service.deleteMany({
            where: { id: { in: serviceIds } },
          });
        }
      } catch (err) {
        console.error("Failed to clean up test services:", err);
      }

      try {
        if (tenantA?.id || tenantB?.id) {
          const tenantIds = [tenantA?.id, tenantB?.id].filter(
            Boolean
          ) as string[];
          await db.tenant.deleteMany({
            where: { id: { in: tenantIds } },
          });
        }
      } catch (err) {
        console.error("Failed to clean up test tenants:", err);
      }
    }, 45000);

    it("asserts tenant A can list only its own services", async () => {
      const servicesA = await listServices(tenantA.id);
      expect(servicesA.length).toBeGreaterThanOrEqual(1);

      // Service A must be in tenant A's list
      const foundServiceA = servicesA.find((s) => s.id === serviceA.id);
      expect(foundServiceA).toBeDefined();
      expect(foundServiceA?.name).toBe("Haircut & Styling");

      // Service B must NEVER appear in tenant A's list
      const foundServiceB = servicesA.find((s) => s.id === serviceB.id);
      expect(foundServiceB).toBeUndefined();

      // Every service returned must belong strictly to tenant A
      for (const s of servicesA) {
        expect(s.tenantId).toBe(tenantA.id);
      }
    }, 20000);

    it("asserts tenant B can list only its own services", async () => {
      const servicesB = await listServices(tenantB.id);
      expect(servicesB.length).toBeGreaterThanOrEqual(1);

      // Service B must be in tenant B's list
      const foundServiceB = servicesB.find((s) => s.id === serviceB.id);
      expect(foundServiceB).toBeDefined();
      expect(foundServiceB?.name).toBe("Beard Trim & Shave");

      // Service A must NEVER appear in tenant B's list
      const foundServiceA = servicesB.find((s) => s.id === serviceA.id);
      expect(foundServiceA).toBeUndefined();

      // Every service returned must belong strictly to tenant B
      for (const s of servicesB) {
        expect(s.tenantId).toBe(tenantB.id);
      }
    }, 20000);

    it("asserts tenant A can retrieve its own service by ID", async () => {
      const service = await getServiceById(tenantA.id, serviceA.id);
      expect(service).not.toBeNull();
      expect(service?.id).toBe(serviceA.id);
      expect(service?.tenantId).toBe(tenantA.id);
      expect(service?.name).toBe("Haircut & Styling");
    }, 20000);

    it("asserts getServiceById(A, serviceOfB) returns null (cross-tenant IDOR protection)", async () => {
      // serviceB exists in the database, but belongs to tenant B
      const result = await getServiceById(tenantA.id, serviceB.id);
      expect(result).toBeNull();
    }, 20000);

    it("asserts getServiceById(B, serviceOfA) returns null (bidirectional isolation)", async () => {
      // serviceA exists in the database, but belongs to tenant A
      const result = await getServiceById(tenantB.id, serviceA.id);
      expect(result).toBeNull();
    }, 20000);

    it("returns null for completely non-existent service ID", async () => {
      const result = await getServiceById(
        tenantA.id,
        "non-existent-service-id-123"
      );
      expect(result).toBeNull();
    }, 20000);

    it("creates a new service scoped strictly to the requesting tenant", async () => {
      const newService = await createService(tenantA.id, {
        name: "Express Blowout",
        durationMin: 25,
        bufferMin: 5,
        priceCents: 2500,
      });

      expect(newService.id).toBeDefined();
      expect(newService.tenantId).toBe(tenantA.id);
      expect(newService.name).toBe("Express Blowout");
      expect(newService.durationMin).toBe(25);
      expect(newService.bufferMin).toBe(5);
      expect(newService.priceCents).toBe(2500);
      expect(newService.active).toBe(true);
    }, 20000);

    it("asserts updateService cannot update another tenant's service and leaves it unchanged", async () => {
      const originalServiceB = await db.service.findUnique({
        where: { id: serviceB.id },
      });
      expect(originalServiceB).not.toBeNull();

      // Attempt to update serviceB using tenantA.id
      const result = await updateService(tenantA.id, serviceB.id, {
        name: "Hacked by Tenant A",
        priceCents: 99999,
      });

      // Must return null
      expect(result).toBeNull();

      // Database record for serviceB must remain completely unchanged
      const freshServiceB = await db.service.findUnique({
        where: { id: serviceB.id },
      });
      expect(freshServiceB?.name).toBe(originalServiceB?.name);
      expect(freshServiceB?.priceCents).toBe(originalServiceB?.priceCents);
      expect(freshServiceB?.tenantId).toBe(tenantB.id);
    }, 20000);

    it("asserts updateService successfully updates own service", async () => {
      const updated = await updateService(tenantA.id, serviceA.id, {
        name: "Haircut & Luxury Styling",
        durationMin: 60,
        priceCents: 4500,
      });

      expect(updated).not.toBeNull();
      expect(updated?.id).toBe(serviceA.id);
      expect(updated?.name).toBe("Haircut & Luxury Styling");
      expect(updated?.durationMin).toBe(60);
      expect(updated?.priceCents).toBe(4500);
    }, 20000);

    it("asserts deleteService cannot delete another tenant's service and leaves active=true", async () => {
      // Attempt to delete serviceB using tenantA.id
      const result = await deleteService(tenantA.id, serviceB.id);
      expect(result).toBeNull();

      // Database record for serviceB must remain active
      const freshServiceB = await db.service.findUnique({
        where: { id: serviceB.id },
      });
      expect(freshServiceB?.active).toBe(true);
    }, 20000);

    it("asserts deleteService soft-deletes own service (sets active=false) and excludes from active list", async () => {
      const result = await deleteService(tenantA.id, serviceA.id);
      expect(result).not.toBeNull();
      expect(result?.id).toBe(serviceA.id);
      expect(result?.active).toBe(false);

      // Verify database record has active = false
      const dbRecord = await db.service.findUnique({
        where: { id: serviceA.id },
      });
      expect(dbRecord?.active).toBe(false);

      // Verify active listServices excludes the soft-deleted service
      const activeServices = await listServices(tenantA.id);
      const foundInActive = activeServices.find((s) => s.id === serviceA.id);
      expect(foundInActive).toBeUndefined();

      // Verify includeInactive: true includes it
      const allServices = await listServices(tenantA.id, true);
      const foundInAll = allServices.find((s) => s.id === serviceA.id);
      expect(foundInAll).toBeDefined();
      expect(foundInAll?.active).toBe(false);
    }, 20000);
  }
);
