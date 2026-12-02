import { describe, expect, it } from "vitest"
import { fail, ok } from "./result.js"

describe("Result", () => {
  it("ok carries data", () => expect(ok({ data: 1 })).toMatchObject({ success: true, data: 1 }))
  it("fail carries a literal error code", () => expect(fail({ error: "not_found", msg: "x" })).toMatchObject({ success: false, error: "not_found" }))
})
