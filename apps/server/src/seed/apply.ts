/**
 * Database side of the system-role seed (issue #6): load the current system roles and
 * their grants, and apply a SeedPlan inside one transaction. Kept separate from the
 * pure planner (./plan.ts) and the CLI wrapper (../seed.ts) so integration tests can
 * drive the same code path.
 */
import { inArray, isNull } from "drizzle-orm"
import { coreRolePermissions, coreRoles, type createDb } from "@avuny/hub-db"
import type { SeedPermissionRow, SeedPlan, SeedRoleRow } from "./plan.js"

type Db = ReturnType<typeof createDb>["db"]

export async function loadSystemRoleState(db: Db): Promise<{ roles: SeedRoleRow[]; permissions: SeedPermissionRow[] }> {
  const roles = await db
    .select({ id: coreRoles.id, key: coreRoles.key, name: coreRoles.name })
    .from(coreRoles)
    .where(isNull(coreRoles.tenantId))
  const permissions = roles.length
    ? await db
        .select({
          id: coreRolePermissions.id,
          roleId: coreRolePermissions.roleId,
          effect: coreRolePermissions.effect,
          resource: coreRolePermissions.resource,
          action: coreRolePermissions.action,
          resourceId: coreRolePermissions.resourceId,
        })
        .from(coreRolePermissions)
        .where(
          inArray(
            coreRolePermissions.roleId,
            roles.map((r) => r.id),
          ),
        )
    : []
  return { roles, permissions }
}

export async function applySeedPlan(db: Db, roles: SeedRoleRow[], plan: SeedPlan): Promise<void> {
  await db.transaction(async (tx) => {
    const roleIdByKey = new Map(roles.map((r) => [r.key, r.id]))
    for (const r of plan.rolesToInsert) {
      const [row] = await tx.insert(coreRoles).values({ key: r.key, name: r.name }).returning()
      if (row) roleIdByKey.set(r.key, row.id)
    }
    for (const g of plan.grantsToInsert) {
      const roleId = roleIdByKey.get(g.roleKey)
      if (!roleId) throw new Error(`seed: no role row for key ${g.roleKey}`)
      await tx
        .insert(coreRolePermissions)
        .values({ roleId, effect: g.effect, resource: g.resource, action: g.action, resourceId: g.resourceId })
        .onConflictDoNothing()
    }
    if (plan.grantsToRemove.length)
      await tx.delete(coreRolePermissions).where(
        inArray(
          coreRolePermissions.id,
          plan.grantsToRemove.map((g) => g.id),
        ),
      )
  })
}
