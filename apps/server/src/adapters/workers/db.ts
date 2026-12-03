import type { DbPort } from "../../core/ports/db.port.js"

/**
 * Workers Db stub. Neon driver vs Hyperdrive with a Postgres driver is the open question of
 * the Durable Objects spike (#18, ADR 0007 "Open"); until it reports, every use fails loudly
 * instead of silently falling back to anything.
 */
export function createWorkersDbStub(): DbPort {
  const fail = (): never => {
    throw new Error("Workers Db adapter not implemented: pending the Durable Objects spike (#18), ADR 0007")
  }
  return { getDb: fail, transaction: fail }
}
