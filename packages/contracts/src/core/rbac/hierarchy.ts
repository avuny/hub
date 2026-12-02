/**
 * Hierarchy resolution (new in hub, not in books). A role can be assigned at a scope
 * (tenant, or a product scope such as project or chat group). The evaluator in rbac.ts is
 * unchanged: this module only decides which statements are in play and which resource ids a
 * check offers. Core code: scope names come from the registry, never hard-coded here.
 */
import { appliesTo, evaluate, type PermissionRequest, type PermissionStatement } from "./rbac.js"

export interface ScopeRef {
  type: string
  id: string
}

/** A role assignment already expanded to its statements. */
export interface ScopedStatements {
  scope: ScopeRef
  statements: readonly PermissionStatement[]
}

/**
 * `chain` is the check's resource chain from the most specific to the tenant, e.g. for a card:
 * [{type:"card",id:c1},{type:"project",id:p1},{type:"tenant",id:t1}].
 * An assignment applies when its scope is one of the chain entries. Its statements are
 * evaluated for the request against the chain ids: the statement's own resourceId may equal any
 * id in the chain (or '*'). Deny wins across all applicable assignments. A project-scoped role
 * for project A never applies to a check whose chain holds project B.
 */
export function evaluateInHierarchy(
  assignments: readonly ScopedStatements[],
  chain: readonly ScopeRef[],
  req: Omit<PermissionRequest, "resourceId">
): boolean {
  const applicable = assignments.filter((a) =>
    chain.some((c) => c.type === a.scope.type && c.id === a.scope.id)
  )
  const statements = applicable.flatMap((a) => a.statements)
  let allowed = false
  // collection-level check first: '*' statements only
  const candidateIds: (string | undefined)[] = [undefined, ...chain.map((c) => c.id)]
  for (const id of candidateIds) {
    for (const s of statements) {
      if (s.effect === "deny" && appliesTo(s, { ...req, resourceId: id })) return false
    }
  }
  for (const id of candidateIds) {
    if (evaluate(statements.filter((s) => s.effect === "allow"), { ...req, resourceId: id }))
      allowed = true
  }
  return allowed
}
