import { OpenAPIHono } from "@hono/zod-openapi"
import { cors } from "hono/cors"
import { createHealthRoutes } from "./modules/health/index.js"

export interface AppDeps {
  corsOrigins: string[]
  checkDb?: () => Promise<boolean>
}

/** Builds the whole API. Modules are mounted under /api/v1. New modules: .agents/workflows/new-module.md */
export function createApp(deps: AppDeps) {
  const app = new OpenAPIHono()
  app.use("*", cors({ origin: deps.corsOrigins, credentials: true }))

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
