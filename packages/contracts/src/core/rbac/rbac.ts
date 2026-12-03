// adapted from avuny/books packages/contracts/src/role/rbac.ts @ c402544: plain string tokens, tenant naming, candidate resource ids
/**
 * Pure RBAC rules (no I/O). Shared by server and web. Copied from avuny/books
 * `packages/contracts/src/role/rbac.ts` (dev, 2 Dec 2026) and adapted:
 *  - the statement tokens are plain strings (the catalog is built from the registry, see registry/),
 *  - a check carries a list of candidate resource ids so hierarchy scopes work (hierarchy.ts),
 *  - "organization" became "tenant".
 * Rules (unchanged from books): ALLOW|DENY action on resource [resourceId]; '*' is a wildcard for
 * resource, action and resourceId; an explicit DENY beats any ALLOW; no match means denied; a
 * statement with a specific resourceId only matches a check for that same id; a collection-level
 * check (no id) is only satisfied by '*' statements.
 * Core code: must not import anything from ../../hub.
 */
export const PERMISSION_WILDCARD = "*"
export const PERMISSION_TOKEN_PATTERN = /^([a-z][a-z0-9_]*|\*)$/
export const PERMISSION_CONCRETE_TOKEN_PATTERN = /^[a-z][a-z0-9_]*$/

export type PermissionEffect = "allow" | "deny"

export interface PermissionStatement {
  effect: PermissionEffect
  resource: string
  action: string
  resourceId: string
}

export interface PermissionRequest {
  resource: string
  action: string
  /** Undefined = collection-level check. */
  resourceId?: string
}

const W = PERMISSION_WILDCARD
const tokenMatches = (granted: string, requested: string) => granted === W || granted === requested
const idMatches = (granted: string, requested?: string) =>
  granted === W || (requested !== undefined && granted === requested)

export function appliesTo(s: PermissionStatement, req: PermissionRequest): boolean {
  return (
    tokenMatches(s.resource, req.resource) &&
    tokenMatches(s.action, req.action) &&
    idMatches(s.resourceId, req.resourceId)
  )
}

/** Deny wins; otherwise any applicable allow grants; otherwise denied. */
export function evaluate(
  statements: readonly PermissionStatement[],
  req: PermissionRequest
): boolean {
  let allowed = false
  for (const s of statements) {
    if (!appliesTo(s, req)) continue
    if (s.effect === "deny") return false
    allowed = true
  }
  return allowed
}

/**
 * "update:role" -> { action: "update", resource: "role" }; "create:chat-group" ->
 * resource "chat_group". Throws on malformed keys: a typo in a route fails loudly, not silently.
 */
export function parsePermissionKey(key: string): { action: string; resource: string } {
  const parts = key.split(":")
  const action = parts[0]
  const resource = parts[1]?.replace(/-/g, "_")
  if (
    parts.length !== 2 ||
    !action ||
    !resource ||
    !PERMISSION_CONCRETE_TOKEN_PATTERN.test(action) ||
    !PERMISSION_CONCRETE_TOKEN_PATTERN.test(resource)
  )
    throw new Error(`Invalid permission key "${key}" (expected "action:resource")`)
  return { action, resource }
}

/** What an identity may do inside one tenant. */
export type EffectivePermissions =
  | { kind: "owner" } // implicit full access
  | { kind: "none" } // not an active member
  | { kind: "member"; memberId: string; statements: PermissionStatement[] }

export function canAccess(eff: EffectivePermissions, req: PermissionRequest): boolean {
  if (eff.kind === "owner") return true
  if (eff.kind === "none") return false
  return evaluate(eff.statements, req)
}

/** Shape the web app receives from "my permissions". */
export interface PermissionSnapshot {
  isOwner: boolean
  statements: readonly PermissionStatement[]
}

/** `hasPermission(snapshot, "read:member")` for sidebars and buttons. */
export function hasPermission(
  snapshot: PermissionSnapshot,
  key: string,
  resourceId?: string
): boolean {
  if (snapshot.isOwner) return true
  const { action, resource } = parsePermissionKey(key)
  return evaluate(snapshot.statements, { action, resource, resourceId })
}

/**
 * Privilege-escalation guard: may someone holding `actor` hand out `granted`?
 * Every ALLOW statement must itself be allowed for the actor. Wildcards are compared literally.
 */
export function grantsAll(
  actor: EffectivePermissions,
  granted: readonly PermissionStatement[]
): boolean {
  if (actor.kind === "owner") return true
  if (actor.kind === "none") return false
  return granted
    .filter((s) => s.effect === "allow")
    .every((s) =>
      evaluate(actor.statements, {
        resource: s.resource,
        action: s.action,
        resourceId: s.resourceId,
      })
    )
}
