import { describe, expect, it } from "vitest"
import { isRtl, messages } from "./i18n"

describe("i18n", () => {
  it("Arabic is RTL, English is not", () => {
    expect(isRtl("ar")).toBe(true)
    expect(isRtl("en")).toBe(false)
  })
  it("every English key exists in Arabic", () => expect(Object.keys(messages.ar).sort()).toEqual(Object.keys(messages.en).sort()))
})
