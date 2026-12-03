# Roles: module spec

> System roles and workspace custom roles made of allow and deny permission statements, plus the permission catalog endpoint.

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | planned |
| Phase | P1 |
| Issue | #10 (API), #6 (tables and seed) |
| Hub spec | docs/spec/HUB-SPEC.md sections 4.1, 4.2, 4.3, 4.5, 11, 12 items 2, 3 |
| Registry keys | `read:role`, `create:role`, `update:role`, `delete:role`; events `role.created`, `role.updated`, `role.deleted`; `scopable: ["project","chat_group"]` |
| Core-shaped | yes (`apps/server/src/core/roles/`, tables `core_roles`, `core_role_permissions`) |
| Depends on | auth (permission service, escalation guard), workspaces, role-assignments (in-use check) |

## 0. Reading order
`AGENTS.md`, [P1-CONVENTIONS.md](../P1-CONVENTIONS.md), `.agents/rules/60-rbac.md`, `.agents/skills/rbac-permissions/SKILL.md`, this file sections 1 to 6.

## 1. Goals and non-goals
Goals: a user with `create:role` can build a custom role from the catalog (allow and deny), edit and delete it; system roles are seeded from the registry and read only; the catalog is served with en and ar labels.
Non-goals: per-resource-id statements (decision R1), role cloning, role import or export, permission matrix UI beyond the editor.

## 2. Domain model and boundaries
Owns `core_roles` and `core_role_permissions`, the seed (issue #6, `expandSystemRole`), role CRUD and the catalog endpoint. Role **assignment** is the role-assignments module. A role is a named list of statements `{ effect, resource, action, resourceId }`; evaluation is in `packages/contracts/src/core/rbac/` and is unchanged (deny wins, no match denies, `*` wildcards).

## 3. Lifecycle and status model
Custom role: exists until deleted (hard delete; it must be unassigned and not referenced by a pending invite). System role: seeded and synced from the registry; never editable through the API.

## 4. Business rules
- R1. Statement shape: `effect` allow or deny; `action` and `resource` are concrete catalog tokens or `*`; `resourceId` is `*` only in P1 (decision R1). The pair `action:resource` must exist in the derived catalog (`derivePermissionCatalog`) unless a wildcard is used; unknown pair: `422 unknown_permission`. Resource uses underscores in statements (`chat_group`), hyphens in keys (`create:chat-group`).
- R2. Name: trimmed, 1 to 50 characters, unique per workspace case-insensitively, and not equal to a system role name in en or ar (`409 role_name_taken`). Description: 0 to 200 characters. At most 200 statements per role. At least one statement.
- R3. List `GET /roles` returns the system roles plus this workspace's custom roles. System roles carry `key` (`administrator`, `member`, `viewer`, `bot`) and `names: { en, ar }`; custom roles have `key null` and a plain `name`. Needs `read:role`.
- R4. Create needs `create:role` at tenant scope, then the escalation guard: every **allow** statement must be held by the actor at tenant scope (`assertGrantsAll`, auth R20). A wildcard statement needs the actor to hold that wildcard. Violation: `403 escalation_denied`. Owner passes. Deny statements are not guarded.
- R5. Update needs `update:role` and the same guard on the **new full statement set**. Body fields are optional; sending `statements` replaces the whole list. System role: `409 system_role_readonly`. Changing statements of a role that holders already use takes effect for them immediately (invalidate the whole workspace's permission cache).
- R6. If the role is currently assigned to any bot member or to a token of a bot, and the new statements cover `invite:member`, `create:role` or `manage:token`, a non-owner actor gets `403 owner_required_for_bot` (auth R21).
- R7. Delete needs `delete:role`. Refused with `409 role_in_use` while any assignment (member or token) or pending invite uses it. System role: `409 system_role_readonly`.
- R8. Another workspace's custom role id is `404 role_not_found`. System roles are visible in every workspace.
- R9. Seed (issue #6): `core_roles` rows with `tenant_id null` and stable `key`, statements from `expandSystemRole`. Idempotent. Removing or renaming a registry action deletes its grants: seed prints a dry run and applies removals only with `--apply`.
- R10. Catalog `GET /permissions` (any active member): `{ items: [{ key, action, resource, module, label: { en, ar }, moduleLabel: { en, ar }, scopable: string[] }] }` from the registry (`product.registry.ts`). Labels: the module label plus the action word; action word labels live in `packages/contracts/src/roles/locales/{en,ar}.json` (`actions.read`, `actions.create`, ...), both locales required.
- R11. Activity: `role.created` `{ name }`, `role.updated` `{ name, changed: [...] }`, `role.deleted` `{ name }`.

## 5. Database
`core_roles`: `id uuid pk`, `tenant_id uuid null fk core_tenants` (null = system role; the "every table has `tenant_id`" test checks that the column exists, nullable here, decision C5), `key text null` (unique where not null), `name text not null`, `description text not null default ''`, `created_by_member_id uuid null`, `created_at`, `updated_at`. Unique `(tenant_id, lower(name))` for custom roles. Check: `(tenant_id is null) = (key is not null)`.
`core_role_permissions`: `id`, `tenant_id uuid null` (same rule), `role_id fk core_roles on delete cascade`, `effect` check in (allow, deny), `resource text`, `action text`, `resource_id text not null default '*'`. Unique `(role_id, effect, resource, action, resource_id)`. Index on `role_id`.

## 6. Contracts and API
Schemas in `packages/contracts/src/roles/`: `RoleSchema { id, key, name, names?, description, isSystem, statements }`, `StatementSchema`, `CreateRoleBodySchema { name, description?, statements }`, `UpdateRoleBodySchema` (partial, at least one field), `CatalogEntrySchema`. Errors: `role_not_found` 404, `role_name_taken` 409, `role_in_use` 409, `system_role_readonly` 409, `unknown_permission` 422, `escalation_denied` 403, `owner_required_for_bot` 403.

| Method and path | Permission | Success | Errors |
|---|---|---|---|
| `GET /workspaces/{wid}/permissions` [getPermissionCatalog] | active member | 200 `{ items }` | 401, 404 |
| `GET /workspaces/{wid}/roles` [listRoles] | `read:role` | 200 `{ items: Role[] }` | 401, 403, 404 |
| `POST /workspaces/{wid}/roles` [createRole] | `create:role` + guard | 201 `Role` | 401, 403, 404, 409, 422 |
| `GET /workspaces/{wid}/roles/{id}` [getRole] | `read:role` | 200 `Role` | 401, 403, 404 |
| `PATCH /workspaces/{wid}/roles/{id}` [updateRole] | `update:role` + guard | 200 `Role` | 401, 403, 404, 409, 422 |
| `DELETE /workspaces/{wid}/roles/{id}` [deleteRole] | `delete:role` | 200 `{ ok: true }` | 401, 403, 404, 409 |

`GET /roles/{id}` is not in spec 4.3; added for the editor screen.

## 7. Permissions, events and limits
Permissions and events exist. System role content today (registry): Administrator `*:*`; Member `read:tenant, read:member, read:role, read:project, create:project, update:project, read/create/update/move/assign:card, read/create/update:page, read:chat, read_history:chat, post:chat, write:decision, propose:summary`; Viewer `read:tenant, read:member, read:project, read:card, read:page, read:chat`; Bot `read:chat, read_history:chat, post:chat, propose:summary, read:card, work:card, read:page` (matches spec 4.5; the designated summarizer's `write:summary` is assigned separately). Do not change these in P1. Limits: none.

## 8. UI
Issue #15. Roles list (system roles read only with a lock badge, custom roles editable). Editor: name, description, permission picker grouped by module (labels from the catalog, en and ar), per permission a three state control (not set, allow, deny), "select all in module", live count. Items the actor does not hold are disabled with a tooltip (guard preview, the server still enforces). Delete is disabled with a message while assigned. Copy keys: `role.list.title`, `role.system.badge`, `role.editor.name`, `role.editor.allow`, `role.editor.deny`, `role.errors.escalation_denied`, `role.errors.role_in_use`, `role.errors.role_name_taken`. States: empty custom roles, loading, save error, unsaved changes warning.

## 9. Acceptance criteria
- AC1. Create a role with allow and deny statements from the catalog; a deny beats an allow when a member holds both, checked through an endpoint that uses the role (R1, spec 12.2).
- AC2. Unknown action or resource gives 422 `unknown_permission`; `resourceId` other than `*` gives 422 (R1).
- AC3. Escalation guard: a Member (who lacks `*:*`) creating a role with `create:role` or `*:*` gets 403; creating a role with only permissions they hold succeeds; owner succeeds (R4, spec 12.3).
- AC4. Update guard is evaluated on the full new set (R5).
- AC5. System roles: listed in every workspace, `PATCH` and `DELETE` give 409 `system_role_readonly`; the `Bot` system role statements equal spec 4.5 (R3, R5, R7).
- AC6. Delete is refused with 409 `role_in_use` while assigned to a member, a token or referenced by a pending invite; succeeds after unassigning (R7, spec 12.2).
- AC7. Name uniqueness is case-insensitive and also blocks system role names (R2).
- AC8. Another workspace's custom role id gives 404 (R8, spec 12.7).
- AC9. Editing a role used by a member changes that member's access on the next request (cache invalidated) (R5).
- AC10. Seed is idempotent; dry run lists removed grants; `--apply` removes them (R9).
- AC11. `GET /permissions` returns every registry permission with en and ar labels; a test fails if a permission lacks an Arabic label (R10).
- AC12. Activity rows for create, update, delete with actor (R11, spec 12.8).

## 10. Open decisions
| ID | Decision | Default | Status |
|---|---|---|---|
| R1 | Statement `resourceId` is `*` only in P1 (the evaluator supports specific ids, the UI and API do not offer them yet) | as written | open (owner; spec 4.1 allows ids) |
| R2 | Custom role limits (200 statements, 50 char name) | as written | open |
| R3 | Roles pending invites block deletion | yes | open |
