import { describe, expect, it } from "vitest"
import { loadNodeEnv } from "./config.js"

describe("node config adapter", () => {
  it("parses process.env through the shared schema", () => {
    const { env, config } = loadNodeEnv({ DATABASE_URL: "postgres://localhost/hub", PORT: "9000" })
    expect(env.PORT).toBe(9000)
    expect(config.get("DATABASE_URL")).toBe("postgres://localhost/hub")
    expect(config.get("CORS_ORIGINS")).toBe("http://localhost:5173")
  })

  it("stops the server on missing values", () => {
    expect(() => loadNodeEnv({})).toThrow()
  })
})
