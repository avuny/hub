import { createDb, type Db } from "@avuny/hub-db"
import type { DbPort } from "../../core/ports/db.port.js"

/**
 * Node Db adapter: the repo's postgres.js client with a pool (ADR 0002) behind the Db port.
 * Deviation from the issue sketch ("pg pool"): the repo standardised on postgres.js, which
 * gives the same pool and real transactions; recorded in ADR 0007 and PORTS.md.
 */
export function createNodeDb(url: string, options: { max?: number } = {}): DbPort<Db> & { close(): Promise<void> } {
  const { db, close } = createDb(url, options)
  return {
    getDb: () => db,
    // The tx argument is a scoped Drizzle client with the same query surface as Db.
    transaction: <T>(run: (tx: Db) => Promise<T>) => db.transaction(async (tx) => run(tx as unknown as Db)),
    close,
  }
}
