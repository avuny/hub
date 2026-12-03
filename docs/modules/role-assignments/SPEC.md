# Role assignments: module spec

> Giving a role to a member at a scope (workspace, project, chat group). The place where hierarchy and sibling isolation become real.

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | planned |
| Phase | P1 |
| Issue | #10 (API), #6 (table), #8 (evaluation) |
| Hub spec | docs/spec/HUB-SPEC.md sections 4.1, 4.3, 11, 12 items 3, 4, 7 |
| Registry keys | `assign:role`, `read:role`; events `role.assigned`, `role.unassigned`; scope types `tenant`, `project`, `chat_group` |
| Core-shaped | yes (`apps/server/src/core/role-assignments/`, table `core_role_assignments`) |
| Depends on | roles, members-identities, projects (scope resolver), auth (permission service) |

## 0. Reading order
`AGENTS.md`, [P1-CONVENTIONS.md](../P1-CONVENTIONS.md), `.agents/rules/60-rbac.md`, the auth SPEC sections 2 and 4 (R17 to R22), this file sections 1 to 6.

## 1. Goals and non-goals
Goals: assign and unassign a role for a member at workspace or project scope (chat group scope when that module registers it); list assignments; keep the permission cache correct; enforce the escalation guard and the bot restriction.
Non-goals: assigning to groups of members, time-limited assignments, assignment history UI, token assignments through this endpoint (tokens module owns them).

## 2. Domain model and boundaries
An assignment is `{ member_id | token_id, role_id, scope_type, scope_id }`. This module owns the table and exposes service functions to others: `assignToToken` and `deleteAllForToken` (tokens), `deleteAllForMember` (members), `createForMember` (invites accept). The HTTP endpoint only handles member assignments in P1. Scope existence and chain come from `ScopeResolver`s (auth SPEC section 2): `tenant` and `project` in P1.

## 3. Lifecycle and status model
An assignment exists or not (hard delete). Archived projects keep their assignments. Removing a member or revoking a token deletes theirs.

## 4. Business rules
- R1. Scope: `scopeType` in the registry scope list (`tenant`, `project`, `chat_group`). For `tenant`, `scopeId` must equal `{wid}` (the API also accepts omitting it and fills it). For others, `ScopeResolver.exists(tenantId, scopeId)` must be true, else `404 scope_not_found`. In P1 `chat_group` has no resolver, so it gives `404 scope_not_found`.
- R2. The member must be active in this workspace (`404 member_not_found`). The role must be a system role or a custom role of this workspace (`404 role_not_found`).
- R3. A role can only be assigned at a scope type its permissions allow: the registry `scopable` lists say which modules' permissions work below the tenant. Rule: an assignment at `project` scope is accepted only if every statement of the role has a resource whose module lists `project` in `scopable` (or the module is the project itself), or the resource is `*` with the role being a system role. If the role contains a statement that can never apply at that scope (for example `create:project` at project scope) it is rejected `422 role_not_scopable` (default; see decision G1). Tenant scope accepts every role.
- R4. Duplicate `(member, role, scopeType, scopeId)`: `409 assignment_exists`.
- R5. Create needs `assign:role` at tenant scope (decision G2: tenant, not the target scope), then the scope-aware escalation guard for the role's allow statements at the target scope (auth R20), then R9, then writes. Violation: `403 escalation_denied`.
- R6. Delete needs `assign:role` at tenant scope. Unassigning needs no guard (it only reduces access). Deleting an assignment that is not in this workspace: `404 assignment_not_found`.
- R7. List needs `read:role`. Filters `memberId`, `scopeType`, `scopeId`. Response includes the role summary `{ id, key, name }` and member `{ id, name, kind }`. A token's assignments are listed through `GET /tokens`, not here.
- R8. After any create or delete: invalidate the permission cache for that member (and for that member's tokens, auth R22) and write `role.assigned` or `role.unassigned` with `{ memberId, roleId, scopeType, scopeId }` (no secrets).
- R9. Bot restriction: if the target member is a bot and the role has an allow statement covering `invite:member`, `create:role` or `manage:token` (wildcards included, helper `coversRestrictedForBots`), only an owner may assign it: `403 owner_required_for_bot`.
- R10. Assigning to an owner member is allowed and has no effect (owners are implicit).
- R11. Hierarchy semantics (evaluated by the permission service, restated here because tests live here): a workspace-scope assignment applies everywhere; a project-scope assignment applies to that project and what is under it; a project A assignment never applies to project B; a check on a resource passes the chain `[resource..., project, tenant]`; deny from any applicable assignment wins; collection-level checks (list, create) need `*` statements in a tenant-scope assignment, so a project-only role cannot list workspace-wide collections.

## 5. Database
`core_role_assignments`
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| tenant_id | uuid not null | index |
| member_id | uuid null fk core_tenant_members | |
| token_id | uuid null fk hub_tokens | |
| role_id | uuid not null fk core_roles | restrict delete |
| scope_type | text not null | check in registry scope types (`tenant`,`project`,`chat_group`) |
| scope_id | uuid not null | for `tenant` equals `tenant_id` |
| created_by_member_id | uuid null | |
| created_at | timestamptz | |
Constraints: check `(member_id is null) <> (token_id is null)` (exactly one); unique `(member_id, role_id, scope_type, scope_id)` where member_id not null; unique `(token_id, role_id, scope_type, scope_id)` where token_id not null; indexes on `(tenant_id, member_id)`, `(tenant_id, token_id)`, `(role_id)`. `token_id` references `hub_tokens`: since #6 creates both tables in one migration, order them so the foreign key resolves.

## 6. Contracts and API
Schemas in `packages/contracts/src/role-assignments/`: `RoleAssignmentSchema { id, memberId, role: { id, key, name }, scopeType, scopeId, createdAt }`, `CreateRoleAssignmentBodySchema { memberId, roleId, scopeType, scopeId? }`. Errors: `assignment_not_found` 404, `assignment_exists` 409, `scope_not_found` 404, `member_not_found` 404, `role_not_found` 404, `role_not_scopable` 422, `escalation_denied` 403, `owner_required_for_bot` 403.

| Method and path | Permission | Success | Errors |
|---|---|---|---|
| `GET /workspaces/{wid}/role-assignments` [listRoleAssignments] | `read:role` | 200 `{ items }` | 401, 403, 404 |
| `POST /workspaces/{wid}/role-assignments` [createRoleAssignment] | `assign:role` + guard | 201 `RoleAssignment` | 401, 403, 404, 409, 422 |
| `DELETE /workspaces/{wid}/role-assignments/{id}` [deleteRoleAssignment] | `assign:role` | 200 `{ ok: true }` | 401, 403, 404 |

## 7. Permissions, events and limits
Permissions `assign:role`, `read:role` exist. Default grants: only Administrator (and the owner) hold `assign:role`. Events `role.assigned`, `role.unassigned` exist. Limits: none. `scopable` is declared on `role` (`project`, `chat_group`) and `project` (`project`) and `chat_group` (`chat_group`) in the registry; **extend `scopable` on `card`, `page`, `chat` modules only in the issues that build them** (P1 does not need it, decision G1).

## 8. UI
Issue #15. On the member row and on a project page: "Roles" panel with chips `Role name · Workspace` or `Role name · Project X`. "Assign role" dialog: role select (system and custom), scope select (Workspace or one of the projects, from the projects list), live explanation line ("applies to every project" or "applies only to Project X"). Unassign with confirm. 403 `escalation_denied` shown as "You cannot give a role with permissions you do not have". Copy keys: `assignment.assign.title`, `assignment.scope.tenant`, `assignment.scope.project`, `assignment.explain.tenant`, `assignment.explain.project`, `assignment.errors.escalation_denied`, `assignment.errors.owner_required_for_bot`, `assignment.errors.assignment_exists`. States: empty ("no roles yet: this member can do nothing"), loading.

## 9. Acceptance criteria
- AC1. Spec 12.4: with projects A and B, a member whose only assignment is `Member` at project A scope can read A and gets 404 for B on project read, and cannot list or create workspace-wide (R11).
- AC2. Workspace scope assignment applies to both projects; deny in a project-scope assignment beats allow from the workspace-scope one for that project only (R11).
- AC3. Escalation: an actor holding `assign:role` plus `read:project` only cannot assign a role containing `create:token`: 403 `escalation_denied`; an owner can (R5, spec 12.3).
- AC4. Scope-aware guard: an actor holding `update:project` only at project A cannot assign a role with `update:project` at project B or at workspace scope (R5).
- AC5. Bot restriction: assigning `*:*`, or a role containing `create:role`, to a bot as non-owner gives 403 `owner_required_for_bot`; owner succeeds (R9).
- AC6. Unknown project id, project of another workspace, and `chat_group` in P1 give 404 `scope_not_found` (R1, spec 12.7).
- AC7. Duplicate assignment gives 409; member or role from another workspace gives 404 (R2, R4).
- AC8. After unassign the member's next request is denied (cache invalidated) (R8).
- AC9. DB constraint: an assignment with both or neither of `member_id` and `token_id` is rejected (section 5).
- AC10. A role that cannot apply at project scope gives 422 `role_not_scopable` (R3).
- AC11. Activity rows `role.assigned` and `role.unassigned` with actor and ids (R8, spec 12.8).
- AC12. Deleting a member or revoking a token removes their assignments (R6 via members and tokens tests).

## 10. Open decisions
| ID | Decision | Default | Status |
|---|---|---|---|
| G1 | Reject roles that contain statements that can never apply at the chosen scope (`role_not_scopable`) | as written; if too strict, accept everything and let non-applicable statements be inert | open |
| G2 | `assign:role` is checked at tenant scope only (no project-level role managers in P1) | as written | open |
| G3 | Unassign needs no escalation guard | as written | open |
