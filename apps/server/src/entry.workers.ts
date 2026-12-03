/// <reference types="@cloudflare/workers-types" />
import { createWorkersConfig } from "./adapters/workers/config.js"
import { createWorkersDbStub } from "./adapters/workers/db.js"
import { createWorkersJobsStub } from "./adapters/workers/jobs.js"
import { createSystemClock } from "./core/ports/clock.port.js"
import { createApp } from "./app.js"

export { RealtimeRoomDurableObject } from "./adapters/workers/realtime.js"

type Bindings = Record<string, unknown> & { REALTIME_ROOM: DurableObjectNamespace }

/**
 * Host A entry skeleton (PORTS.md): the same Hono app, wired with Workers adapters. Db and
 * Jobs are loud stubs until the spike (#18) decides them; health answers "unchecked" for db.
 * Building the app per request is deliberate while the skeleton has no warm state to share.
 */
export default {
  fetch(request: Request, env: Bindings): Promise<Response> | Response {
    const { config } = createWorkersConfig(env)
    const app = createApp({
      config,
      db: createWorkersDbStub(),
      jobs: createWorkersJobsStub(),
      clock: createSystemClock(),
    })
    return app.fetch(request)
  },
}
