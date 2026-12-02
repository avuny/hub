import { describe, expect, it } from "vitest"
import { canAccess, evaluate, grantsAll, hasPermission, parsePermissionKey, type PermissionStatement } from "./rbac.js"

const allow = (action: string, resource: string, resourceId = "*"): PermissionStatement => ({ effect: "allow", action, resource, resourceId })
const deny = (action: string, resource: string, resourceId = "*"): PermissionStatement => ({ effect: "deny", action, resource, resourceId })

describe("evaluate", () => {
  it("denies when nothing matches", () => expect(evaluate([], { action: "read", resource: "project" })).toBe(false))
  it("deny beats allow", () =>
    expect(evaluate([allow("*", "*"), deny("delete", "project")], { action: "delete", resource: "project" })).toBe(false))
  it("wildcards match", () => expect(evaluate([allow("*", "project")], { action: "read", resource: "project" })).toBe(true))
  it("a specific resourceId does not satisfy a collection check", () =>
    expect(evaluate([allow("read", "project", "p1")], { action: "read", resource: "project" })).toBe(false))
  it("a specific resourceId matches only that id", () => {
    const s = [allow("read", "project", "p1")]
    expect(evaluate(s, { action: "read", resource: "project", resourceId: "p1" })).toBe(true)
    expect(evaluate(s, { action: "read", resource: "project", resourceId: "p2" })).toBe(false)
  })
})

describe("parsePermissionKey", () => {
  it("hyphen becomes underscore", () => expect(parsePermissionKey("create:chat-group")).toEqual({ action: "create", resource: "chat_group" }))
  it("throws on bad keys", () => {
    expect(() => parsePermissionKey("create")).toThrow()
    expect(() => parsePermissionKey("Create:Project")).toThrow()
  })
})

describe("canAccess and hasPermission", () => {
  it("owner can do anything, none nothing", () => {
    expect(canAccess({ kind: "owner" }, { action: "x", resource: "y" })).toBe(true)
    expect(canAccess({ kind: "none" }, { action: "x", resource: "y" })).toBe(false)
  })
  it("hasPermission reads a snapshot", () => {
    expect(hasPermission({ isOwner: false, statements: [allow("read", "member")] }, "read:member")).toBe(true)
    expect(hasPermission({ isOwner: false, statements: [] }, "read:member")).toBe(false)
  })
})

describe("grantsAll (escalation guard)", () => {
  const actor = { kind: "member", memberId: "m1", statements: [allow("read", "project"), allow("create", "card")] } as const
  it("allows handing out what you hold", () => expect(grantsAll({ ...actor, statements: [...actor.statements] }, [allow("read", "project")])).toBe(true))
  it("refuses anything you do not hold", () => expect(grantsAll({ ...actor, statements: [...actor.statements] }, [allow("delete", "project")])).toBe(false))
  it("compares wildcards literally", () => expect(grantsAll({ ...actor, statements: [...actor.statements] }, [allow("*", "project")])).toBe(false))
  it("a none actor grants nothing, an owner everything", () => {
    expect(grantsAll({ kind: "none" }, [])).toBe(false)
    expect(grantsAll({ kind: "owner" }, [allow("*", "*")])).toBe(true)
  })
})
