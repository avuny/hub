import type { Jobs } from "../../core/ports/jobs.port.js"

/**
 * Workers Jobs stub. Cron Triggers, DO alarms or Queues is decided with the host spike (#18).
 * Registration works so the composition root shape is real; scheduling fails loudly.
 */
export function createWorkersJobsStub(): Jobs {
  const fail = (): never => {
    throw new Error("Workers Jobs adapter not implemented: pending the Durable Objects spike (#18), ADR 0007")
  }
  return {
    register: () => undefined,
    enqueue: fail,
    schedule: fail,
  }
}
