import { serve } from "@hono/node-server"
import { sql } from "drizzle-orm"
import { logger } from "@avuny/hub-logger"
import { loadNodeEnv } from "./adapters/node/config.js"
import { createNodeDb } from "./adapters/node/db.js"
import { createNodeJobs } from "./adapters/node/jobs.js"
import { createNodeRateLimiter } from "./adapters/node/rate-limiter.js"
import { createNodeRealtimeHub } from "./adapters/node/realtime.js"
import { createEnvLimits } from "./core/limits/limits.port.js"
import { createSystemClock } from "./core/ports/clock.port.js"
import { createApp } from "./app.js"

// Host B entry (PORTS.md): wires the Node adapters into the host-independent app.
const { env, config, limits } = loadNodeEnv()
const db = createNodeDb(env.DATABASE_URL)

const app = createApp({
  config,
  db,
  realtime: createNodeRealtimeHub(),
  jobs: createNodeJobs(),
  rateLimiter: createNodeRateLimiter(),
  clock: createSystemClock(),
  limits: createEnvLimits(limits),
  checkDb: async () => {
    try {
      await db.getDb().execute(sql`select 1`)
      return true
    } catch {
      return false
    }
  },
})

serve({ fetch: app.fetch, port: env.PORT }, (info) => logger.info(`Hub API on http://localhost:${info.port}`))
