import { LOCALES, type ProductConfig } from "./types.js"

const KEY = /^[a-z][a-z0-9_]*$/
const EVENT = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/

/**
 * Validates a product registry and returns it unchanged. Throws one error listing every problem,
 * so server start and CI fail loudly. Rules follow core plan section 5:
 * 1 keys are lowercase snake_case and unique, 2 sidebar groups exist, 3 role grants point at
 * real `<action>:<module>` keys, 4 every localized string has every supported locale,
 * 5 event names are unique, 6 limit keys are valid, 7 core reserved modules are present.
 */
export const CORE_RESERVED_MODULES = ["tenant", "member", "role", "token", "invite", "activity_log"] as const

export function defineProduct(config: ProductConfig): ProductConfig {
  const problems = validateProduct(config)
  if (problems.length > 0) throw new Error(`Invalid product registry:\n- ${problems.join("\n- ")}`)
  return config
}

export function validateProduct(c: ProductConfig): string[] {
  const p: string[] = []
  const locales = c.locales.supported
  for (const l of locales) if (!LOCALES.includes(l)) p.push(`unsupported locale "${l}"`)
  if (!locales.includes(c.locales.default)) p.push("default locale is not in supported locales")

  const checkLocalized = (where: string, v: Record<string, string> | undefined) => {
    for (const l of locales) if (!v?.[l]?.trim()) p.push(`${where}: missing "${l}" text`)
  }
  checkLocalized("product.name", c.product.name)
  checkLocalized("tenant.labels.singular", c.tenant.labels.singular)
  checkLocalized("tenant.labels.plural", c.tenant.labels.plural)

  const scopeTypes = new Set<string>(["tenant"])
  for (const s of c.tenant.scopes ?? []) {
    if (!KEY.test(s.type)) p.push(`scope "${s.type}": invalid key`)
    if (scopeTypes.has(s.type)) p.push(`scope "${s.type}": duplicate`)
    if (!scopeTypes.has(s.parent)) p.push(`scope "${s.type}": parent "${s.parent}" must be declared before it`)
    scopeTypes.add(s.type)
    checkLocalized(`scope ${s.type}.singular`, s.labels.singular)
    checkLocalized(`scope ${s.type}.plural`, s.labels.plural)
  }

  for (const [g, spec] of Object.entries(c.sidebarGroups)) {
    if (!KEY.test(g)) p.push(`sidebar group "${g}": invalid key`)
    checkLocalized(`sidebar group ${g}`, spec.label)
  }

  const permissionKeys = new Set<string>()
  const events = new Set<string>()
  for (const [m, spec] of Object.entries(c.modules)) {
    if (!KEY.test(m)) p.push(`module "${m}": invalid key`)
    checkLocalized(`module ${m}.label`, spec.label)
    for (const [a, as] of Object.entries(spec.actions)) {
      if (!KEY.test(a)) p.push(`module ${m}: action "${a}" invalid key`)
      if (as.permission) permissionKeys.add(`${a}:${m}`)
      if (as.event) {
        if (!EVENT.test(as.event)) p.push(`module ${m}.${a}: event "${as.event}" must look like resource.action`)
        if (events.has(as.event)) p.push(`event "${as.event}" is declared twice`)
        events.add(as.event)
      }
    }
    for (const s of spec.scopable ?? [])
      if (!scopeTypes.has(s)) p.push(`module ${m}: scopable "${s}" is not a declared scope`)
    if (spec.sidebar) {
      if (!(spec.sidebar.group in c.sidebarGroups)) p.push(`module ${m}: sidebar group "${spec.sidebar.group}" does not exist`)
      if (!spec.sidebar.path.startsWith("/")) p.push(`module ${m}: sidebar path must start with "/"`)
      checkLocalized(`module ${m}.sidebar.label`, spec.sidebar.label)
    }
  }
  for (const r of CORE_RESERVED_MODULES)
    if (!(r in c.modules)) p.push(`core reserved module "${r}" is missing`)
  for (const e of c.extraEvents ?? []) {
    if (events.has(e)) p.push(`event "${e}" is declared twice`)
    events.add(e)
  }

  const roleKeys = new Set<string>()
  for (const r of c.systemRoles) {
    if (!KEY.test(r.key)) p.push(`system role "${r.key}": invalid key`)
    if (roleKeys.has(r.key)) p.push(`system role "${r.key}": duplicate`)
    roleKeys.add(r.key)
    checkLocalized(`system role ${r.key}.name`, r.name)
    for (const g of r.grants) {
      if (g === "*:*") continue
      const [a, m] = g.split(":")
      const key = `${a}:${m}`
      const wildcard = a === "*" || m === "*"
      if (!a || !m || g.split(":").length !== 2) p.push(`system role ${r.key}: bad grant "${g}"`)
      else if (!wildcard && !permissionKeys.has(key.replace(/-/g, "_")) )
        p.push(`system role ${r.key}: grant "${g}" is not a permission in the registry`)
    }
  }

  for (const [k, l] of Object.entries(c.limits)) {
    if (!KEY.test(k)) p.push(`limit "${k}": invalid key`)
    if (!/^[A-Z][A-Z0-9_]*$/.test(l.env)) p.push(`limit ${k}: env name "${l.env}" invalid`)
    if (!Number.isInteger(l.default) || l.default < 0) p.push(`limit ${k}: default must be a non-negative integer`)
  }
  return p
}
