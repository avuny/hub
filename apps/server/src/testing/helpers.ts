/**
 * Test helpers for the identity data model (issue #6). Integration tests use these to
 * stand up a tenant and a member without repeating the insert chains.
 */
import type { createDb } from "@avuny/hub-db"
import { coreTenantMembers, coreTenants, coreUsers } from "@avuny/hub-db"

type Db = ReturnType<typeof createDb>["db"]

let counter = 0
const unique = (prefix: string) => `${prefix}-${Date.now()}-${counter++}`

export async function createTestTenant(db: Db, name = unique("tenant")) {
  const [tenant] = await db.insert(coreTenants).values({ name }).returning()
  if (!tenant) throw new Error("createTestTenant: insert returned no row")
  return tenant
}

export async function createTestMember(
  db: Db,
  opts: { tenantId: string; kind?: "human" | "bot"; name?: string; userId?: string },
) {
  const kind = opts.kind ?? "human"
  let userId = opts.userId ?? null
  if (kind === "human" && !userId) {
    const suffix = unique("user")
    const [user] = await db
      .insert(coreUsers)
      .values({ email: `${suffix}@example.test`, username: suffix.replace(/[^a-z0-9-]/g, "-").slice(0, 32) })
      .returning()
    if (!user) throw new Error("createTestMember: user insert returned no row")
    userId = user.id
  }
  const [member] = await db
    .insert(coreTenantMembers)
    .values({ tenantId: opts.tenantId, kind, userId, name: opts.name ?? unique("member") })
    .returning()
  if (!member) throw new Error("createTestMember: insert returned no row")
  return member
}
