import type { SidebarGroup } from "@avuny/hub-contracts"

/**
 * Registry-driven sidebar (core-shaped: no hub imports, see .agents/rules/05-core-boundary.md).
 * It renders groups produced by deriveSidebar() and hides items the user lacks permission for.
 * `can` and `hrefFor` come from the app, so this file knows no product words or routes.
 */
export interface SidebarProps {
  groups: readonly SidebarGroup[]
  can: (permissionKey: string) => boolean
  /** Builds the full href for a tenant-relative item path. */
  hrefFor: (path: string) => string
  activePath?: string
}

export function visibleGroups(groups: readonly SidebarGroup[], can: (key: string) => boolean) {
  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => can(i.permission)) }))
    .filter((g) => g.items.length > 0)
}

export function Sidebar({ groups, can, hrefFor, activePath }: SidebarProps) {
  return (
    <nav aria-label="Main">
      {visibleGroups(groups, can).map((g) => (
        <section key={g.key}>
          <h2>{g.label}</h2>
          <ul>
            {g.items.map((i) => (
              <li key={i.module}>
                <a href={hrefFor(i.path)} aria-current={activePath === i.path ? "page" : undefined}>
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}
