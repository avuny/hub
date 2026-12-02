---
name: api-hono-routes
description: Add an endpoint with the Result and error-map pattern
---

# API route

Reference: `apps/server/src/modules/health` (routes) and `src/core/http/handle-result.ts`.

```ts
// <name>.error-map.ts
import type { ErrorMap } from "../../core/http/handle-result.js"
export const projectErrorMap: ErrorMap<ProjectError> = { project_not_found: 404, project_key_taken: 409, limit_reached: 409 }

// <name>.routes.ts
export function createProjectRoutes(deps: { service: ProjectService }) {
  const router = new OpenAPIHono()
  router.openapi(
    createRoute({ method: "post", path: "/workspaces/{wid}/projects", operationId: "createProject", tags: ["projects"],
      request: { params: ..., body: { content: { "application/json": { schema: CreateProjectBodySchema } } } },
      responses: { 201: {...}, 403: {...}, 404: {...}, 409: {...} } }),
    async (c) => handleResult(c, await deps.service.create(ctx(c), c.req.valid("json")), projectErrorMap, 201)
  )
  return router
}
```

Rules: literal status keys in `responses`; the service does the permission check; mount in `src/app.ts` under `v1`; add a route integration test in `*.int.test.ts`.
