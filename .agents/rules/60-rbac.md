# Rule: permissions and roles

Source: spec section 4, `packages/contracts/src/core/rbac/`.

- Statement: `allow|deny`, `action`, `resource`, `resourceId`; `*` is a wildcard for each. **Deny beats allow. No match means denied.** A statement with a specific `resourceId` matches only that id; a collection check needs `*`. These semantics come from avuny/books and do not change.
- Hierarchy (new in Hub): a role is assigned at a scope: tenant, or a registry-declared scope (project, chat group). A check passes the chain `[resource, ..., project, tenant]`. An assignment applies only if its scope is in the chain. A project-scoped role never applies to a sibling project. Use `evaluateInHierarchy`. Write the isolation tests first.
- Escalation guard: nobody creates a role, assignment, invite or token with a statement they do not hold (`grantsAll`). The tenant owner is the only exception.
- Token permissions = the token's own assignments, capped by the owning identity's current permissions.
- Bot identities do not get `invite:member`, `create:role` or `manage:token` unless an owner grants them explicitly.
- Service layer checks permissions. The web hides things by permission only as a convenience.
- Adding a permission: add the action in the registry with `permission: true`, add it to the system roles that need it, add en and ar labels (module label), add tests. Removing or renaming one deletes grants at the next seed: call it out in the PR.
