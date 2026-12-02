import { limitReached, type LimitReached, type LimitValues } from "@avuny/hub-contracts"

/**
 * Services call this port, never process.env. Order in a service: permission check, then limits,
 * then business rules. Backed by env values today; a plan system can replace the backend.
 */
export interface Limits {
  max(key: string): number
  /** Returns the 409 body when `current` already reached the limit, otherwise null. */
  check(key: string, current: number): LimitReached | null
}

export function createEnvLimits(values: LimitValues): Limits {
  const max = (key: string) => {
    const v = values[key]
    if (v === undefined) throw new Error(`Unknown limit "${key}"`)
    return v
  }
  return {
    max,
    check: (key, current) => (current >= max(key) ? limitReached(key, max(key)) : null),
  }
}
