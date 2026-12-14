import { env } from "@/lib/env";

type Bucket = { count: number; resetAt: number };

const globalStore = globalThis as unknown as {
  __vyntaraRateBuckets?: Map<string, Bucket>;
};
const buckets =
  globalStore.__vyntaraRateBuckets ?? new Map<string, Bucket>();
globalStore.__vyntaraRateBuckets = buckets;

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
};

async function upstashLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult | null> {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  try {
    const { Redis } = await import("@upstash/redis");
    const { Ratelimit } = await import("@upstash/ratelimit");
    const redis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
    const limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${Math.ceil(windowMs / 1000)} s`),
      prefix: "vyntara:rl",
    });
    const result = await limiter.limit(key);
    return {
      success: result.success,
      limit,
      remaining: result.remaining,
      reset: result.reset,
    };
  } catch (error) {
    console.error("[rate-limit] upstash failed, using memory:", (error as Error).message);
    return null;
  }
}

/** Fixed-window limiter. In-memory fallback is per-instance (documented). */
export async function rateLimit(
  key: string,
  limit = 10,
  windowMs = 60_000
): Promise<RateLimitResult> {
  const remote = await upstashLimit(key, limit, windowMs);
  if (remote) return remote;

  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, bucket);
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return { success: true, limit, remaining: limit - 1, reset: bucket.resetAt };
  }
  existing.count += 1;
  return {
    success: existing.count <= limit,
    limit,
    remaining: Math.max(0, limit - existing.count),
    reset: existing.resetAt,
  };
}

export function rateLimitKey(prefix: string, request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return `${prefix}:${ip}`;
}
