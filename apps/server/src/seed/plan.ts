/**
 * Pure seed planning for system roles (issue #6). Given the contracts registry and the
 * rows already in the database, compute the inserts and removals needed so that
 * `core_roles` / `core_role_permissions` match `expandSystemRole` exactly.
 * No I/O here: unit-tested without a database, applied by ../seed.ts.
 */
import { expandSystemRole, type ProductConfig } from "@avuny/hub-contracts"

export interface SeedRoleRow {
  id: string
  key: string
  name: string
}

export interface SeedPermissionRow {
  id: string
  roleId: string
  effect: string
  resource: string
  action: string
  resourceId: string
}

export interface GrantToInsert {
  roleKey: string
  effect: string
  resource: string
  action: string
  resourceId: string
}

export interface SeedPlan {
  rolesToInsert: { key: string; name: string }[]
  /** Grants present in the registry expansion but missing from the database. */
  grantsToInsert: GrantToInsert[]
  /** Database grants no longer produced by the registry; only removed with --apply. */
  grantsToRemove: { id: string; roleKey: string; resource: string; action: string; resourceId: string }[]
}

const grantKey = (g: { effect: string; resource: string; action: string; resourceId: string }) =>
  `${g.effect}:${g.resource}:${g.action}:${g.resourceId}`

/** System roles are the rows with a NULL tenant_id, identified by their registry key. */
export function planSystemRoleSeed(
  config: ProductConfig,
  roles: SeedRoleRow[],
  permissions: SeedPermissionRow[],
): SeedPlan {
  const roleByKey = new Map(roles.map((r) => [r.key, r]))
  const plan: SeedPlan = { rolesToInsert: [], grantsToInsert: [], grantsToRemove: [] }
  const wantedByRole = new Map<string, Set<string>>()

  for (const spec of config.systemRoles) {
    const name = spec.name.en
    if (!roleByKey.has(spec.key)) plan.rolesToInsert.push({ key: spec.key, name })
    const wanted = new Set(expandSystemRole(config, spec).map(grantKey))
    wantedByRole.set(spec.key, wanted)

    const role = roleByKey.get(spec.key)
    if (!role) {
      for (const g of expandSystemRole(config, spec))
        plan.grantsToInsert.push({ roleKey: spec.key, ...g })
      continue
    }
    const existing = permissions.filter((p) => p.roleId === role.id)
    const existingKeys = new Set(existing.map(grantKey))
    for (const g of expandSystemRole(config, spec))
      if (!existingKeys.has(grantKey(g))) plan.grantsToInsert.push({ roleKey: spec.key, ...g })
    for (const p of existing)
      if (!wanted.has(grantKey(p)))
        plan.grantsToRemove.push({
          id: p.id,
          roleKey: spec.key,
          resource: p.resource,
          action: p.action,
          resourceId: p.resourceId,
        })
  }
  return plan
}
