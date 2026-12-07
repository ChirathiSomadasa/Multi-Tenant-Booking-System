/**
 * Simple in-memory fixed-window rate limiter for public booking and cancellation endpoints.
 *
 * SERVERLESS LIMITATION:
 * This implementation stores counters in process memory (a module-level Map).
 * In serverless environments (e.g. Vercel Functions), each cold start or concurrent
 * function instance maintains its own isolated memory, so limits are enforced per
 * instance rather than globally across all edge/serverless workers. For strict global
 * rate limiting in high-traffic production, back this with Redis (e.g. Upstash) or
 * a persistent database table.
 */

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  now?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const MAX_STORE_ENTRIES = 10_000;

export function checkRateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = options.now ?? Date.now();
  const { limit, windowMs } = options;

  // Periodic lightweight cleanup to bound memory growth
  if (rateLimitStore.size > MAX_STORE_ENTRIES) {
    for (const [entryKey, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(entryKey);
      }
    }
  }

  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterMs: 0,
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: Math.max(0, existing.resetAt - now),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterMs: 0,
  };
}

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}
