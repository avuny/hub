import type { JobHandler, Jobs } from "../../core/ports/jobs.port.js"

/**
 * Node Jobs adapter: in-process scheduler. One-shot Date schedules and "@every <seconds>s"
 * intervals; full cron syntax lands with the jobs feature that needs it (PORTS.md rule 5:
 * the port stays the contract, the adapter grows behind it). In-memory: a restart loses
 * pending one-shot jobs, so handlers must stay idempotent and re-enqueueable.
 */
export function createNodeJobs(): Jobs & { stop(): void } {
  const handlers = new Map<string, JobHandler>()
  const timers = new Set<ReturnType<typeof setTimeout>>()

  const later = (fn: () => void, ms: number, repeat: boolean) => {
    const timer = repeat ? setInterval(fn, ms) : setTimeout(fn, ms)
    timers.add(timer)
  }

  return {
    register(name, handler) {
      if (handlers.has(name)) throw new Error(`Job handler "${name}" registered twice`)
      handlers.set(name, handler)
    },
    enqueue(name, payload, opts) {
      const handler = handlers.get(name)
      if (!handler) throw new Error(`No handler registered for job "${name}"`)
      later(() => void handler(payload), (opts?.delaySeconds ?? 0) * 1000, false)
      return Promise.resolve()
    },
    schedule(name, cronOrAt) {
      const handler = handlers.get(name)
      if (!handler) throw new Error(`No handler registered for job "${name}"`)
      if (cronOrAt instanceof Date) {
        later(() => void handler(undefined), Math.max(0, cronOrAt.getTime() - Date.now()), false)
        return Promise.resolve()
      }
      const every = /^@every (\d+)s$/.exec(cronOrAt)
      if (!every) throw new Error('Node scheduler supports a Date or "@every <seconds>s"')
      later(() => void handler(undefined), Number(every[1]) * 1000, true)
      return Promise.resolve()
    },
    stop() {
      for (const timer of timers) {
        clearTimeout(timer)
        clearInterval(timer)
      }
      timers.clear()
    },
  }
}
