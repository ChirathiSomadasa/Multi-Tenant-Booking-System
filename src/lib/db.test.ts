import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";

const hasDb = Boolean(process.env.DATABASE_URL);

describe("db client (src/lib/db.ts)", () => {
  it.skipIf(!hasDb)(
    "connects to Neon Postgres and executes a simple query",
    async () => {
      const result = await db.$queryRaw<Array<{ ok: number }>>`SELECT 1 as ok`;
      expect(result).toBeDefined();
      expect(result.length).toBeGreaterThan(0);
      expect(Number(result[0].ok)).toBe(1);
    },
    40000
  );
});
