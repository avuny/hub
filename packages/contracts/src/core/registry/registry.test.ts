/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from "vitest"
import registry from "../../product.registry.js"
import { defineProduct, derivePermissionCatalog, deriveEvents, deriveSidebar, expandSystemRole, resolveLimits, validateProduct, type ProductConfig } from "../index.js"

describe("hub registry", () => {
  it("is valid", () => expect(validateProduct(registry as ProductConfig)).toEqual([]))
  it("derives the v2.0 permission catalog (spec section 4.2, workspace = tenant)", () => {
    const keys = derivePermissionCatalog(registry as ProductConfig).map((e) => e.key)
    for (const k of ["read:tenant", "invite:member", "assign:role", "create:token", "manage:token", "configure:board", "work:card", "read_history:chat", "configure:summary", "read:activity-log", "create:chat-group"])
      expect(keys).toContain(k)
  })
  it("has unique events", () => {
    const e = deriveEvents(registry as ProductConfig)
    expect(new Set(e).size).toBe(e.length)
  })
  it("builds the sidebar in both locales", () => {
    expect(deriveSidebar(registry as ProductConfig, "en")[0]?.items.length).toBeGreaterThan(0)
    expect(deriveSidebar(registry as ProductConfig, "ar")[0]?.label).toMatch(/[\u0600-\u06FF]/)
  })
  it("the Bot role has no member, role or token permissions (spec 4.5)", () => {
    const bot = registry.systemRoles.find((r) => r.key === "bot")!
    const keys = expandSystemRole(registry as ProductConfig, bot).map((s) => `${s.action}:${s.resource}`)
    expect(keys.some((k) => /:(member|role|token)$/.test(k))).toBe(false)
    expect(keys).toContain("read_history:chat")
  })
  it("limit defaults match spec 3C and env overrides", () => {
    expect(resolveLimits(registry as ProductConfig, {}).projects_per_workspace).toBe(10)
    expect(resolveLimits(registry as ProductConfig, { HUB_MAX_PROJECTS_PER_WORKSPACE: "2" }).projects_per_workspace).toBe(2)
    expect(() => resolveLimits(registry as ProductConfig, { HUB_MAX_PROJECTS_PER_WORKSPACE: "x" })).toThrow()
  })
})

describe("validation", () => {
  const bad = (patch: (c: any) => void) => {
    const c = structuredClone(registry) as any
    patch(c)
    return validateProduct(c)
  }
  it("rejects a missing ar string", () => expect(bad((c) => (c.modules.project.label.ar = ""))).toEqual(expect.arrayContaining([expect.stringContaining("missing \"ar\"")])))
  it("rejects a grant that is not in the registry", () => expect(bad((c) => c.systemRoles[1].grants.push("fly:project")).join()).toContain("not a permission"))
  it("rejects an unknown sidebar group", () => expect(bad((c) => (c.modules.project.sidebar.group = "nope")).join()).toContain("does not exist"))
  it("rejects a duplicate event", () => expect(bad((c) => (c.modules.project.actions.update.event = "project.created")).join()).toContain("twice"))
  it("rejects a missing core module", () => expect(bad((c) => delete c.modules.role).join()).toContain("reserved"))
  it("defineProduct throws", () => expect(() => defineProduct({ ...(registry as ProductConfig), systemRoles: [] , modules: {} })).toThrow())
})
