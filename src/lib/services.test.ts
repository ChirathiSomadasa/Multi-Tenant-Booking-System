import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import { listServices, getServiceById } from "@/lib/services";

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
    }, 25000);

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
    }, 25000);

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
  }
);
