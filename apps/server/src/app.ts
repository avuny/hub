import { OpenAPIHono } from "@hono/zod-openapi"
import { cors } from "hono/cors"
import type { Limits } from "./core/limits/limits.port.js"
import type { Clock, Config, DbPort, Jobs, RateLimiter, RealtimeHub } from "./core/ports/index.js"
import { createHealthRoutes } from "./modules/health/index.js"

/**
 * Composition root input: ports only (ADR 0007). app.ts imports nothing from adapters/; the
 * entry files wire the host's adapters in. `checkDb` stays a callback because the port's
 * database type is host-specific and health only needs up/down.
 */
export interface AppDeps {
  config: Config
  db?: DbPort
  realtime?: RealtimeHub
  jobs?: Jobs
  rateLimiter?: RateLimiter
  clock?: Clock
  limits?: Limits
  checkDb?: () => Promise<boolean>
}

/** Builds the whole API. Modules are mounted under /api/v1. New modules: .agents/workflows/new-module.md */
export function createApp(deps: AppDeps) {
  const app = new OpenAPIHono()
  const corsOrigins = deps.config
    .get("CORS_ORIGINS")
    .split(",")
    .map((s) => s.trim())
  app.use("*", cors({ origin: corsOrigins, credentials: true }))

  const v1 = new OpenAPIHono()
  v1.route("/", createHealthRoutes({ checkDb: deps.checkDb }))
  app.route("/api/v1", v1)

  // OpenAPI 3.1 document for tools, MCP connectors and the generated web client (spec section 5).
  app.doc31("/openapi.json", {
    openapi: "3.1.0",
    info: { title: "Hub API", version: "0.0.0" },
  })
  app.onError((err, c) => {
    // Never echo internals. Details go to the logger once it is wired in the request middleware (P1).
    console.error(err)
    return c.json({ error: "internal_error", message: "Something went wrong" }, 500)
  })
  app.notFound((c) => c.json({ error: "not_found", message: "Not found" }, 404))
  return app
}
