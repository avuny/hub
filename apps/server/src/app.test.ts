import { describe, expect, it } from "vitest"
import { createApp } from "./app.js"

describe("app", () => {
  const app = createApp({ corsOrigins: ["http://localhost:5173"] })
  it("GET /api/v1/health", async () => {
    const res = await app.request("/api/v1/health")
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: "ok", db: "unchecked" })
  })
  it("serves an OpenAPI 3.1 document", async () => {
    const doc = await (await app.request("/openapi.json")).json()
    expect(doc.openapi).toBe("3.1.0")
    expect(Object.keys(doc.paths)).toContain("/api/v1/health")
  })
  it("unknown paths return the {error, message} body", async () => {
    const res = await app.request("/nope")
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: "not_found", message: "Not found" })
  })
})
