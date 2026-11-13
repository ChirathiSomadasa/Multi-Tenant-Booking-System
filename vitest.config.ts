import path from "node:path";
import dns from "node:dns";
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "vitest/config";

if (typeof dns.setDefaultResultOrder === "function") {
  try {
    dns.setDefaultResultOrder("ipv4first");
  } catch {
    // Ignore if not supported
  }
}

// Ensure NODE_ENV is set to test so .env.test is loaded if present
if (!process.env.NODE_ENV) {
  Object.assign(process.env, { NODE_ENV: "test" });
}

// Read environment variables using Next.js's normal env loading
loadEnvConfig(process.cwd());

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    testTimeout: 45000,
    hookTimeout: 45000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
