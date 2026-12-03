import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { eq, like, sql } from "drizzle-orm"
import {
  coreRoleAssignments,
  coreRolePermissions,
  coreRoles,
  coreTenantMembers,
  coreTenants,
  coreUsers,
  createDb,
  hubProjects,
  hubTokens,
  runMigrations,
} from "@avuny/hub-db"
import { productRegistry } from "@avuny/hub-contracts"
import { applySeedPlan, loadSystemRoleState } from "../seed/apply.js"
import { planSystemRoleSeed } from "../seed/plan.js"
import { createTestMember, createTestTenant } from "../testing/helpers.js"

// Needs the test database: pnpm test:db:up (see docs/TESTING.md).
const url = process.env.TEST_DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/avuny_hub_test"
const { db, close } = createDb(url, { max: 2 })

/**
 * Tables with no tenant_id by design (issue #6, hub spec 3B, ADR 0006):
 * core_users/core_sessions are global auth tables, core_tenants IS the tenant,
 * and core_role_permissions scopes through its role (system roles have a NULL tenant).
 */
const GLOBAL_TABLES = new Set(["core_users", "core_sessions", "core_tenants", "core_role_permissions"])

describe("identity data model (issue #6)", () => {
  beforeAll(async () => {
    await runMigrations(url)
  })
  afterAll(async () => {
    // Tenants first: members restrict user deletion, so users go last.
    await db.delete(coreTenants)
    await db.delete(coreUsers).where(like(coreUsers.email, "%@example.test"))
    await close()
  })

  it("puts tenant_id on every core and hub table except the global auth tables", async () => {
    const withTenant = new Set(
      (
        (await db.execute(
          sql`select table_name from information_schema.columns where table_schema = 'public' and column_name = 'tenant_id'`,
        )) as unknown as { table_name: string }[]
      ).map((r) => r.table_name),
    )
    const tables = (await db.execute(
      sql`select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'`,
    )) as unknown as { table_name: string }[]
    const seen: string[] = []
    for (const { table_name: name } of tables) {
      if (name.startsWith("__drizzle") || GLOBAL_TABLES.has(name)) continue
      if (!name.startsWith("core_") && !name.startsWith("hub_")) continue
      seen.push(name)
      expect(withTenant.has(name), `${name} is missing tenant_id`).toBe(true)
    }
    // Guard against an empty pass: the new tables must actually be present.
    for (const name of ["core_tenant_members", "core_roles", "core_role_assignments", "core_invitations", "core_activity_log", "hub_tokens", "hub_projects"])
      expect(seen).toContain(name)
  })

  it("enforces the member xor token check on role assignments", async () => {
    const tenant = await createTestTenant(db)
    const member = await createTestMember(db, { tenantId: tenant.id })
    const [role] = await db
      .insert(coreRoles)
      .values({ tenantId: tenant.id, key: "custom", name: "Custom" })
      .returning()
    if (!role) throw new Error("role insert returned no row")

    await expect(
      db.insert(coreRoleAssignments).values({ tenantId: tenant.id, roleId: role.id }),
    ).rejects.toThrow()
    await expect(
      db
        .insert(coreRoleAssignments)
        .values({ tenantId: tenant.id, memberId: member.id, tokenId: crypto.randomUUID(), roleId: role.id }),
    ).rejects.toThrow()

    await db.insert(coreRoleAssignments).values({ tenantId: tenant.id, memberId: member.id, roleId: role.id })
    // token_id is a value reference to hub_tokens.id (no FK: core never depends on product tables)
    await db.insert(coreRoleAssignments).values({ tenantId: tenant.id, tokenId: crypto.randomUUID(), roleId: role.id })
  })

  it("rejects a human member without a user and enforces username rules", async () => {
    const tenant = await createTestTenant(db)
    await expect(
      db.insert(coreTenantMembers).values({ tenantId: tenant.id, kind: "human", name: "no-user" }),
    ).rejects.toThrow()
    await expect(
      db.insert(coreUsers).values({ email: "bad@example.test", username: "Has Spaces" }),
    ).rejects.toThrow()
  })

  it("enforces unique email and username case-insensitively", async () => {
    await db.insert(coreUsers).values({ email: "case@example.test", username: "case-user" })
    await expect(
      db.insert(coreUsers).values({ email: "CASE@example.test", username: "other-user" }),
    ).rejects.toThrow()
    await expect(
      db.insert(coreUsers).values({ email: "other@example.test", username: "case-user" }),
    ).rejects.toThrow()
  })

  it("enforces a unique project key per tenant and a unique token hash", async () => {
    const tenant = await createTestTenant(db)
    const other = await createTestTenant(db)
    await db.insert(hubProjects).values({ tenantId: tenant.id, name: "One", key: "one", template: "kanban" })
    await expect(
      db.insert(hubProjects).values({ tenantId: tenant.id, name: "Dup", key: "one", template: "kanban" }),
    ).rejects.toThrow()
    await db.insert(hubProjects).values({ tenantId: other.id, name: "Fine", key: "one", template: "scrum" })
    await expect(
      db.insert(hubProjects).values({ tenantId: other.id, name: "Bad", key: "two", template: "waterfall" }),
    ).rejects.toThrow()

    const member = await createTestMember(db, { tenantId: tenant.id })
    await db.insert(hubTokens).values({ tenantId: tenant.id, memberId: member.id, hash: "hash-1", name: "t1" })
    await expect(
      db.insert(hubTokens).values({ tenantId: tenant.id, memberId: member.id, hash: "hash-1", name: "t2" }),
    ).rejects.toThrow()
  })

  it("seeds system roles idempotently and flags stale grants in the plan", async () => {
    let state = await loadSystemRoleState(db)
    const first = planSystemRoleSeed(productRegistry, state.roles, state.permissions)
    await applySeedPlan(db, state.roles, first)

    state = await loadSystemRoleState(db)
    const second = planSystemRoleSeed(productRegistry, state.roles, state.permissions)
    expect(second.rolesToInsert).toEqual([])
    expect(second.grantsToInsert).toEqual([])
    expect(second.grantsToRemove).toEqual([])
    expect(state.roles.map((r) => r.key).sort()).toEqual(productRegistry.systemRoles.map((r) => r.key).sort())

    // A grant the registry no longer produces shows up as a removal (what a dry-run prints).
    const member = state.roles.find((r) => r.key === "member")
    if (!member) throw new Error("member role not seeded")
    const [stale] = await db
      .insert(coreRolePermissions)
      .values({ roleId: member.id, effect: "allow", resource: "tenant", action: "delete" })
      .returning()
    if (!stale) throw new Error("stale grant insert returned no row")
    state = await loadSystemRoleState(db)
    const withStale = planSystemRoleSeed(productRegistry, state.roles, state.permissions)
    expect(withStale.grantsToRemove.map((g) => g.id)).toContain(stale.id)
    await db.delete(coreRolePermissions).where(eq(coreRolePermissions.id, stale.id))
  })
})
