/**
 * Rate limiting port (PORTS.md "Other ports"). In-memory on Node; DO- or Postgres-backed on
 * Workers (decided with the host spike). Fixed window per key.
 */
export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetAt: Date
}

export interface RateLimiter {
  consume(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult>
}
