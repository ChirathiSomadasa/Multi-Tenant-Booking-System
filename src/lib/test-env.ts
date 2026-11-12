import fs from "node:fs";
import path from "node:path";
import dns from "node:dns";

/**
 * Load test settings from .env.test if present.
 * Security notice: Env values are never printed, logged, or exposed in error messages.
 */
export function loadTestEnvIfPresent(
  filePath: string = path.resolve(process.cwd(), ".env.test")
) {
  // Configure DNS resolution to prefer IPv4 on Windows/Node environments
  if (typeof dns.setDefaultResultOrder === "function") {
    try {
      dns.setDefaultResultOrder("ipv4first");
    } catch {
      // Ignore if not supported
    }
  }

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
