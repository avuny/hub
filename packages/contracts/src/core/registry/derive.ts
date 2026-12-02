import type { Locale, ProductConfig, SystemRoleSpec } from "./types.js"

export interface CatalogEntry {
  /** `action:resource` with the module key hyphenated, e.g. "create:chat-group". */
  key: string
  action: string
  resource: string
  module: string
}

/** Permission catalog derived from the registry. Permissions are code, not data. */
export function derivePermissionCatalog(c: ProductConfig): CatalogEntry[] {
  const out: CatalogEntry[] = []
  for (const [module, spec] of Object.entries(c.modules))
    for (const [action, a] of Object.entries(spec.actions))
      if (a.permission)
        out.push({ key: `${action}:${module.replace(/_/g, "-")}`, action, resource: module, module })
  return out.sort((a, b) => a.key.localeCompare(b.key))
}

export function deriveEvents(c: ProductConfig): string[] {
  const out = [...(c.extraEvents ?? [])]
  for (const spec of Object.values(c.modules))
    for (const a of Object.values(spec.actions)) if (a.event) out.push(a.event)
  return out.sort()
}

export interface SidebarItem {
  module: string
  label: string
  icon: string
  path: string
  /** `<action>:<module>` the user must hold to see the item. */
  permission: string
  feature?: string
}
export interface SidebarGroup {
  key: string
  label: string
  icon: string
  items: SidebarItem[]
}

/** Sidebar tree in the given locale. Items need a `read` permission on their module, if one exists. */
export function deriveSidebar(c: ProductConfig, locale: Locale): SidebarGroup[] {
  const groups = Object.entries(c.sidebarGroups)
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([key, g]) => ({ key, label: g.label[locale], icon: g.icon, items: [] as SidebarItem[] }))
  for (const [module, spec] of Object.entries(c.modules)) {
    if (!spec.sidebar) continue
    groups.find((g) => g.key === spec.sidebar!.group)?.items.push({
      module,
      label: spec.sidebar.label[locale],
      icon: spec.sidebar.icon,
      path: spec.sidebar.path,
      permission: `read:${module.replace(/_/g, "-")}`,
      feature: spec.sidebar.feature,
    })
  }
  return groups.filter((g) => g.items.length > 0)
}

/** System roles expanded to statements against the catalog ('*:*' and 'read:*' style wildcards). */
export function expandSystemRole(c: ProductConfig, role: SystemRoleSpec) {
  const catalog = derivePermissionCatalog(c)
  const keys = new Set<string>()
  for (const g of role.grants) {
    if (g === "*:*") return [{ effect: "allow" as const, resource: "*", action: "*", resourceId: "*" }]
    const [a, m] = g.split(":") as [string, string]
    for (const e of catalog)
      if ((a === "*" || a === e.action) && (m === "*" || m.replace(/-/g, "_") === e.module)) keys.add(e.key)
  }
  return [...keys].sort().map((k) => {
    const e = catalog.find((x) => x.key === k)!
    return { effect: "allow" as const, resource: e.module, action: e.action, resourceId: "*" }
  })
}
