/**
 * Background work port (PORTS.md). Used for the expired-invite and token sweep, magic-link
 * cleanup and summary reminders. Handlers are registered once in the composition root and must
 * be idempotent: delivery is at-least-once on every host.
 */
export type JobHandler = (payload: unknown) => Promise<void>

export interface Jobs {
  /** Runs a registered handler after `delaySeconds` (0 = as soon as the host allows). */
  enqueue(name: string, payload: unknown, opts?: { delaySeconds?: number }): Promise<void>
  /** Recurring work. `cronOrAt` is a cron expression or a one-shot Date. */
  schedule(name: string, cronOrAt: string | Date): Promise<void>
  /** Composition root registers each handler exactly once. */
  register(name: string, handler: JobHandler): void
}
