/**
 * Registry contract (core-shaped, see docs/decisions/0003-registry.md and the core plan section 5).
 * A product has exactly one registry file that calls defineProduct(). Core code reads only this
 * shape and never imports product code. Data only, no functions.
 */
export const LOCALES = ["en", "ar"] as const
export type Locale = (typeof LOCALES)[number]
export type Localized = Record<Locale, string>

export interface ActionSpec {
  /** true = a grantable permission `<action>:<module>` exists. */
  permission?: true
  /** Activity log event name. Shipped event names are never renamed or removed. */
  event?: string
}

export interface SidebarSpec {
  group: string
  label: Localized
  icon: string
  /** Tenant-relative path. */
  path: string
  /** Generic feature flag key, resolved by the plans/limits layer. */
  feature?: string
}

export interface ModuleSpec {
  actions: Record<string, ActionSpec>
  sidebar?: SidebarSpec
  /** Scope types a role for this module can be assigned at, besides the tenant. */
  scopable?: readonly string[]
  /** Human label per locale, used in permission matrices. */
  label: Localized
}

export interface SystemRoleSpec {
  key: string
  name: Localized
  /** `<action>:<module>` keys. '*:*' is everything. */
  grants: readonly string[]
}

export interface LimitSpec {
  type: "int"
  default: number
  /** Environment variable that overrides the default. */
  env: string
}

export interface ScopeLevelSpec {
  type: string
  /** Parent scope type; the tenant is the root and has no parent. */
  parent: string
  labels: { singular: Localized; plural: Localized }
}

export interface ProductConfig {
  contractVersion: 1
  product: { key: string; name: Localized }
  locales: { supported: readonly Locale[]; default: Locale }
  tenant: {
    /** Word used in code and API paths ("workspace"). Core calls the concept "tenant". */
    key: string
    /** URL segment used by the web app. */
    urlSegment: string
    labels: { singular: Localized; plural: Localized }
    /** Hierarchical scopes below the tenant, e.g. project, chat_group. */
    scopes?: readonly ScopeLevelSpec[]
  }
  sidebarGroups: Record<string, { label: Localized; icon: string; order: number }>
  modules: Record<string, ModuleSpec>
  systemRoles: readonly SystemRoleSpec[]
  limits: Record<string, LimitSpec>
  /** Events that are not tied to a module action. */
  extraEvents?: readonly string[]
}
