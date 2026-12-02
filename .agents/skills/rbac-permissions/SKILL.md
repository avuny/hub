---
name: rbac-permissions
description: Add a permission, a system role grant, or a scoped check
---

# Permissions

1. Registry: `actions: { <action>: { permission: true, event?: "<resource>.<action>" } }` on the module. The key is `<action>:<module-with-hyphens>`.
2. System roles: add the key (or `read:*` style wildcard) to `systemRoles[].grants` in the registry.
3. Service check: build the chain for the resource (`[card, project, tenant]`), load the actor's scoped assignments, call `evaluateInHierarchy(assignments, chain, { action, resource })`. Owner short-circuits (`canAccess`).
4. Escalation: for create or update of roles, assignments, invites and tokens call `grantsAll(actor, statements)` first.
5. Tests: allow, deny wins, sibling project isolation, other tenant 404.
Files: `packages/contracts/src/core/rbac/*`.
