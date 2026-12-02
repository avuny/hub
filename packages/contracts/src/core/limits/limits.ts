import type { ProductConfig } from "../registry/types.js"

/** Response body of a refused action. HTTP status 409. */
export interface LimitReached {
  error: "limit_reached"
  limit: string
  max: number
}

export type LimitValues = Record<string, number>

/**
 * Resolves limit values from env over the registry defaults. Services call a `Limits` port
 * (apps/server core/limits), never process.env. A plan system can replace this later.
 */
export function resolveLimits(
  c: ProductConfig,
  env: Record<string, string | undefined>
): LimitValues {
  const out: LimitValues = {}
  for (const [key, spec] of Object.entries(c.limits)) {
    const raw = env[spec.env]
    if (raw === undefined || raw === "") {
      out[key] = spec.default
      continue
    }
    const n = Number(raw)
    if (!Number.isInteger(n) || n < 0) throw new Error(`${spec.env} must be a non-negative integer, got "${raw}"`)
    out[key] = n
  }
  return out
}

export const limitReached = (limit: string, max: number): LimitReached => ({
  error: "limit_reached",
  limit,
  max,
})
