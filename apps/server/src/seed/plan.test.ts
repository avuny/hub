import { describe, expect, it } from "vitest"
import { expandSystemRole, productRegistry } from "@avuny/hub-contracts"
import { planSystemRoleSeed } from "./plan.js"

const adminGrants = expandSystemRole(productRegistry, productRegistry.systemRoles[0]!)

describe("planSystemRoleSeed", () => {
  it("inserts every system role and grant on an empty database", () => {
    const plan = planSystemRoleSeed(productRegistry, [], [])
    expect(plan.rolesToInsert.map((r) => r.key)).toEqual(
      productRegistry.systemRoles.map((r) => r.key),
    )
    expect(plan.grantsToRemove).toEqual([])
    expect(plan.grantsToInsert.length).toBeGreaterThan(0)
    // The administrator wildcard expands to a single allow *:*:* row.
    expect(plan.grantsToInsert.filter((g) => g.roleKey === "administrator")).toEqual(adminGrants.map((g) => ({ roleKey: "administrator", ...g })))
  })

  it("is a no-op when the database already matches the registry (idempotent)", () => {
    const first = planSystemRoleSeed(productRegistry, [], [])
    const roles = first.rolesToInsert.map((r, i) => ({ id: `role-${i}`, key: r.key, name: r.name }))
    const roleIdByKey = new Map(roles.map((r) => [r.key, r.id]))
    const permissions = first.grantsToInsert.map((g, i) => ({
      id: `perm-${i}`,
      roleId: roleIdByKey.get(g.roleKey)!,
      effect: g.effect,
      resource: g.resource,
      action: g.action,
      resourceId: g.resourceId,
    }))
    const plan = planSystemRoleSeed(productRegistry, roles, permissions)
    expect(plan.rolesToInsert).toEqual([])
    expect(plan.grantsToInsert).toEqual([])
    expect(plan.grantsToRemove).toEqual([])
  })

  it("flags database grants the registry no longer produces as removals", () => {
    const roles = [{ id: "role-member", key: "member", name: "Member" }]
    const wanted = planSystemRoleSeed(productRegistry, roles, [
      // one stale grant that is not part of the member expansion
      { id: "perm-stale", roleId: "role-member", effect: "allow", resource: "tenant", action: "delete", resourceId: "*" },
    ])
    expect(wanted.grantsToRemove).toEqual([
      { id: "perm-stale", roleKey: "member", resource: "tenant", action: "delete", resourceId: "*" },
    ])
    expect(wanted.grantsToInsert.length).toBeGreaterThan(0)
  })
})
