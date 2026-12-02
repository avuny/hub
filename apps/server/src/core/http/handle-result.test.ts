import { Hono } from "hono"
import { describe, expect, it } from "vitest"
import { fail, ok } from "@avuny/hub-utils"
import { handleResult } from "./handle-result.js"

describe("handleResult", () => {
  const app = new Hono()
  app.get("/ok", (c) => handleResult(c, ok({ data: { a: 1 } }), { nope: 404 }))
  app.get("/fail", (c) => handleResult(c, fail({ error: "nope" as const, msg: "Not here" }), { nope: 404 }))
  it("returns data on success", async () => expect(await (await app.request("/ok")).json()).toEqual({ a: 1 }))
  it("maps an error code to a status and the {error, message} body", async () => {
    const res = await app.request("/fail")
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: "nope", message: "Not here" })
  })
})
