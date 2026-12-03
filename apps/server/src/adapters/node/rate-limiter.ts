import type { RateLimiter, RateLimitResult } from "../../core/ports/rate-limiter.port.js"

/** Node RateLimiter adapter: fixed window in process memory. */
export function createNodeRateLimiter(): RateLimiter {
  const buckets = new Map<string, { count: number; resetAtMs: number }>()
  return {
    consume(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
      const now = Date.now()
      let bucket = buckets.get(key)
      if (!bucket || bucket.resetAtMs <= now) {
        bucket = { count: 0, resetAtMs: now + windowSeconds * 1000 }
        buckets.set(key, bucket)
      }
      bucket.count += 1
      const allowed = bucket.count <= limit
      return Promise.resolve({
        allowed,
        remaining: Math.max(0, limit - bucket.count),
        resetAt: new Date(bucket.resetAtMs),
      })
    },
  }
}
