import { describe, it, expect, beforeEach } from "vitest";
import { checkRateLimit, resetRateLimitStore } from "./rate-limit";

describe("In-memory rate limiter (src/lib/rate-limit.ts)", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("allows requests within the configured limit", () => {
    const now = 1_000_000;
    const opts = { limit: 3, windowMs: 60_000, now };

    const r1 = checkRateLimit("ip1:slug", opts);
    const r2 = checkRateLimit("ip1:slug", opts);
    const r3 = checkRateLimit("ip1:slug", opts);

    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(2);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(1);
    expect(r3.allowed).toBe(true);
    expect(r3.remaining).toBe(0);
  });

  it("blocks requests exceeding the limit until the window expires", () => {
    const now = 1_000_000;
    const windowMs = 60_000;

    for (let i = 0; i < 3; i++) {
      checkRateLimit("ip2:slug", { limit: 3, windowMs, now });
    }

    const blocked = checkRateLimit("ip2:slug", {
      limit: 3,
      windowMs,
      now: now + 10_000,
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterMs).toBe(50_000);

    // After window expires, requests are allowed again
    const afterReset = checkRateLimit("ip2:slug", {
      limit: 3,
      windowMs,
      now: now + windowMs + 1,
    });
    expect(afterReset.allowed).toBe(true);
    expect(afterReset.remaining).toBe(2);
  });

  it("isolates limits per key", () => {
    const now = 1_000_000;
    const opts = { limit: 1, windowMs: 60_000, now };

    expect(checkRateLimit("booking:ipA", opts).allowed).toBe(true);
    expect(checkRateLimit("booking:ipA", opts).allowed).toBe(false);
    expect(checkRateLimit("booking:ipB", opts).allowed).toBe(true);
  });
});
