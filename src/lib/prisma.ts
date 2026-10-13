import { loadEnvConfig } from "@next/env";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import { PrismaClient } from "../../prisma/generated/client";

// Read environment variables through Next.js's normal env loading
loadEnvConfig(process.cwd());

// Required for Node.js runtime environments to support WebSockets for Neon
neonConfig.webSocketConstructor = ws;

// In Next.js, process.env.DATABASE_URL is populated from .env (pooled connection)
const connectionString = process.env.DATABASE_URL;

const adapter = new PrismaNeon({ connectionString });

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
