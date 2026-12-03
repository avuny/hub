/**
 * Database port (PORTS.md). `TDatabase` is the host's Drizzle client type; core never names it,
 * because core must not import `@avuny/hub-db`. The composition root (`entry.*.ts`) binds the
 * concrete type. Migrations always run from a Node script, never through this port on Workers.
 */
export interface DbPort<TDatabase = unknown> {
  /** Plain queries. */
  getDb(): TDatabase
  /** Real BEGIN/COMMIT/ROLLBACK on one connection. */
  transaction<T>(run: (tx: TDatabase) => Promise<T>): Promise<T>
}
