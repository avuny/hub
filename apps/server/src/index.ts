import { serve } from "@hono/node-server"
import { sql } from "drizzle-orm"
import { createDb } from "@avuny/hub-db"
import { logger } from "@avuny/hub-logger"
import { createApp } from "./app.js"
import { loadEnv } from "./env.js"

const env = loadEnv()
const { db } = createDb(env.DATABASE_URL)
const app = createApp({
  corsOrigins: env.CORS_ORIGINS.split(",").map((s) => s.trim()),
  checkDb: async () => {
    try {
      await db.execute(sql`select 1`)
      return true
    } catch {
      return false
    }
  },
})

serve({ fetch: app.fetch, port: env.PORT }, (info) => logger.info(`Hub API on http://localhost:${info.port}`))
