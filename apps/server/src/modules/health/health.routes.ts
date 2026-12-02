import { createRoute, OpenAPIHono } from "@hono/zod-openapi"
import { HealthResponseSchema } from "./health.contract.js"

/** Closure-factory route pattern: deps in, router out. `checkDb` is optional so unit tests need no database. */
export function createHealthRoutes(deps: { checkDb?: () => Promise<boolean> }) {
  const router = new OpenAPIHono()
  router.openapi(
    createRoute({
      method: "get",
      path: "/health",
      tags: ["system"],
      responses: {
        200: { content: { "application/json": { schema: HealthResponseSchema } }, description: "Server is up" },
      },
    }),
    async (c) => {
      const db: "up" | "down" | "unchecked" = deps.checkDb ? ((await deps.checkDb()) ? "up" : "down") : "unchecked"
      return c.json({ status: "ok" as const, db }, 200)
    }
  )
  return router
}
