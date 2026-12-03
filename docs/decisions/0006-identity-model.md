# 0006 Identity and access data model

Date: 2026-12-03. Issue: #6. Status: accepted.

## Context

P1a needs the identity and access tables before any module (auth, members, roles,
tokens, invites, activity log) can store state. The Hub spec sections 3B, 3C, 4.1, 10
and 11 fix the shape: global users, tenant-scoped members and roles, role assignments
at tenant or lower scopes, and hub-only access tokens and projects.

## Decisions

1. **Global auth tables.** `core_users` and `core_sessions` carry no `tenant_id`. A user
   exists once across tenants; sessions are refresh-token based and store only the token
   hash. Users are never hard-deleted (status `deleted` instead): the members -> users
   foreign key is RESTRICT so a human member can never lose its user row. Every other
   table has `tenant_id`, enforced by an integration test that lists the schema.
2. **Email and username are unique case-insensitively** (unique indexes on
   `lower(email)` / `lower(username)`). Usernames match `^[a-z0-9-]{3,32}$` and are
   global (Q12): invitations reference users by username.
3. **Members, not users, belong to tenants.** `core_tenant_members` has a `kind`
   (`human` | `bot`); a human member must reference a user, a bot member must not.
   Permissions and tokens attach to members, so bots and humans are treated the same
   way everywhere else.
4. **System roles are seeded rows, not code constants.** `core_roles` with a NULL
   `tenant_id` are the system roles from `productRegistry.systemRoles`; their grants in
   `core_role_permissions` are produced by `expandSystemRole`. `pnpm seed` is
   idempotent, prints removals in dry-run, and only deletes stale grants with `--apply`.
   Custom roles are the same rows with a tenant set. `core_role_permissions` carries no
   `tenant_id`: a grant scopes through its role, and system roles have a NULL tenant.
   The tenant_id coverage test exempts exactly these four tables (users, sessions,
   tenants, role_permissions).
5. **`core_role_assignments.token_id` has no database foreign key.** Tokens live in
   `hub_tokens` (hub-only, per the spec), and core tables never depend on product
   tables, so the reference is by value. The `member_id xor token_id` check constraint
   still guarantees exactly one principal per assignment. Application code joins the
   token when it needs it.
6. **Projects are hub tables.** `hub_projects` keys are unique per tenant; `template`
   is `kanban` | `scrum` (spec 5.1).
7. **Activity log is append-only**: `core_activity_log` rows are never updated; actor is
   a member id (or NULL for system events), payload is jsonb metadata.

## Consequences

- Module PRs (auth #7/#8, members #10, tokens #11, invites #12) build on these tables
  without new migrations for the basics.
- Removing a permission from a system role requires a reviewed `seed --apply`; the
  dry-run output is the review artifact.
