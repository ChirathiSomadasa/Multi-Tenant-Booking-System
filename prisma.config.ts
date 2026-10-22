import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

// Read environment variables through Next.js's normal env loading
loadEnvConfig(process.cwd());

// Use DIRECT_URL if available; fallback to DATABASE_URL to avoid breaking builds when DIRECT_URL is omitted
const directUrl =
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL ||
  "postgresql://placeholder:placeholder@localhost:5432/placeholder";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url:
      directUrl + (directUrl.includes("?") ? "&" : "?") + "connect_timeout=30",
  },
});
