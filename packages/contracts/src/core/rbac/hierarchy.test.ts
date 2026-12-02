import { describe, expect, it } from "vitest"
import { evaluateInHierarchy, type ScopeRef } from "./hierarchy.js"
import type { PermissionStatement } from "./rbac.js"

const allow = (action: string, resource: string, resourceId = "*"): PermissionStatement => ({ effect: "allow", action, resource, resourceId })
const deny = (action: string, resource: string, resourceId = "*"): PermissionStatement => ({ effect: "deny", action, resource, resourceId })
const T: ScopeRef = { type: "tenant", id: "t1" }
const chain = (project: string, card = "c1"): ScopeRef[] => [{ type: "card", id: card }, { type: "project", id: project }, T]

describe("evaluateInHierarchy", () => {
  const projectA = { scope: { type: "project", id: "pA" }, statements: [allow("read", "card")] }
  it("a project-scoped role grants access inside that project", () =>
    expect(evaluateInHierarchy([projectA], chain("pA"), { action: "read", resource: "card" })).toBe(true))
  it("a project-scoped role gives nothing in a sibling project", () =>
    expect(evaluateInHierarchy([projectA], chain("pB"), { action: "read", resource: "card" })).toBe(false))
  it("a tenant-scoped role applies everywhere below", () => {
    const a = { scope: T, statements: [allow("read", "card")] }
    expect(evaluateInHierarchy([a], chain("pA"), { action: "read", resource: "card" })).toBe(true)
    expect(evaluateInHierarchy([a], chain("pB"), { action: "read", resource: "card" })).toBe(true)
  })
  it("deny in an applicable scope beats an allow above it", () => {
    const a = { scope: T, statements: [allow("read", "card")] }
    const d = { scope: { type: "project", id: "pA" }, statements: [deny("read", "card")] }
    expect(evaluateInHierarchy([a, d], chain("pA"), { action: "read", resource: "card" })).toBe(false)
    expect(evaluateInHierarchy([a, d], chain("pB"), { action: "read", resource: "card" })).toBe(true)
  })
  it("a deny scoped to project A does not leak into project B", () => {
    const d = { scope: { type: "project", id: "pA" }, statements: [deny("read", "card")] }
    const a = { scope: { type: "project", id: "pB" }, statements: [allow("read", "card")] }
    expect(evaluateInHierarchy([d, a], chain("pB"), { action: "read", resource: "card" })).toBe(true)
  })
  it("a statement on one card id does not cover another card", () => {
    const a = { scope: { type: "project", id: "pA" }, statements: [allow("read", "card", "c1")] }
    expect(evaluateInHierarchy([a], chain("pA", "c1"), { action: "read", resource: "card" })).toBe(true)
    expect(evaluateInHierarchy([a], chain("pA", "c2"), { action: "read", resource: "card" })).toBe(false)
  })
  it("no assignments means denied", () => expect(evaluateInHierarchy([], chain("pA"), { action: "read", resource: "card" })).toBe(false))
})
