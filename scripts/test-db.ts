import { db } from "../src/lib/db";

async function main() {
  console.log("Connecting to Neon Postgres via src/lib/db.ts...");
  const result =
    await db.$queryRaw`SELECT 1 as connected, NOW() as server_time`;
  console.log("Query executed successfully:", result);
  await db.$disconnect();
}

main().catch((err) => {
  console.error("Database query failed:", err);
  process.exit(1);
});
