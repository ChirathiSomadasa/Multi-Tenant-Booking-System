import { loadEnvConfig } from "@next/env";
import { defineConfig, env } from "prisma/config";

// Read environment variables through Next.js's normal env loading
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DIRECT_URL") + "&connect_timeout=30",
  },
});
