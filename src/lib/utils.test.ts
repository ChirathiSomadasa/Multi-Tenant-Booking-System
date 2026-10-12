import { describe, expect, it } from "vitest";
import { formatSlug } from "@/lib/utils";

describe("formatSlug", () => {
  it("converts a business name into a lowercase, hyphenated slug", () => {
    expect(formatSlug("Acme Barbers")).toBe("acme-barbers");
  });

  it("removes special characters and trims extraneous whitespace", () => {
    expect(formatSlug("  Hello, World! & Co.  ")).toBe("hello-world-co");
  });

  it("handles already formatted slugs cleanly", () => {
    expect(formatSlug("acme-barbers-123")).toBe("acme-barbers-123");
  });
});
