import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";

const hasDb = Boolean(process.env.DATABASE_URL);

describe("Prisma database connection", () => {
  it.skipIf(!hasDb)(
    "connects to the Neon Postgres database successfully",
    async () => {
      const result = await prisma.$queryRaw<
        Array<{ connected: number }>
      >`SELECT 1 as connected`;
      expect(result).toBeDefined();
      expect(result.length).toBeGreaterThan(0);
      expect(Number(result[0].connected)).toBe(1);
      await prisma.$disconnect();
    }
  );
});
