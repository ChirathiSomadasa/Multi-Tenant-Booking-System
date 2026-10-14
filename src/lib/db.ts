import { loadEnvConfig } from "@next/env";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import { PrismaClient } from "../../prisma/generated/client";

// Read environment variables using Next.js's normal env loading
loadEnvConfig(process.cwd());

// Required for Node.js runtime environments to support WebSockets for Neon
neonConfig.webSocketConstructor = ws;

// In Next.js, process.env.DATABASE_URL is populated from .env (pooled connection)
const connectionString = process.env.DATABASE_URL;

const adapter = new PrismaNeon({ connectionString });

/**
 * Prisma Client Singleton for Next.js:
 *
 * In development, Next.js frequently clears the Node.js module cache whenever
 * files are changed (Hot Module Replacement / Fast Refresh). If we created a new
 * PrismaClient in ordinary module scope, each code change would instantiate a brand new
 * PrismaClient and open a new pool of database connections. Under active development,
 * this quickly exhausts the database's available connection limit.
 *
 * Attaching the client to the global scope (`globalThis`) prevents multiple instances
 * from being created during hot reloads. In production, `globalThis` is not used, so the
 * client behaves as a standard single instance.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient({ adapter });
export const prisma = db;
export default db;

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
