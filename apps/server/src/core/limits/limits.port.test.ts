import { describe, expect, it } from "vitest"
import { createEnvLimits } from "./limits.port.js"

describe("Limits port", () => {
  const limits = createEnvLimits({ projects_per_workspace: 2 })
  it("allows below the max", () => expect(limits.check("projects_per_workspace", 1)).toBeNull())
  it("refuses at the max with the 409 body", () =>
    expect(limits.check("projects_per_workspace", 2)).toEqual({ error: "limit_reached", limit: "projects_per_workspace", max: 2 }))
  it("throws on an unknown key", () => expect(() => limits.max("nope")).toThrow())
})
