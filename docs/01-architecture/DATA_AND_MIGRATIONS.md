# Data Storage and Migration Standards

## Storage and boundaries

PostgreSQL + Drizzle is selected. `packages/db` owns schemas/migrations; only `apps/server` imports it. PostgreSQL is the durable source of truth, including for chat, decisions, summaries and cursors.

## Naming and tenancy

- Core-shaped tables use `core_`; Hub product tables use `hub_`.
- Tenant key/columns use neutral `tenant_id`, not `workspace_id` (ADR 0004).
- Every tenant-owned table has `tenant_id` from the first migration. Global user and session tables are explicit exceptions in issue #6.
- Index tenant FKs and key lookups (token hash, email/username where relevant, project key, room/message order).
- Only server repositories issue Drizzle queries.

## Conceptual table inventory

P1 core-shaped: `core_users`, `core_sessions`, `core_tenants`, `core_tenant_members`, `core_roles`, `core_role_permissions`, `core_role_assignments`, `core_invitations`, `core_activity_log`. P1 Hub-shaped: `hub_tokens`, `hub_projects`. Identity/member is one `core_tenant_members` row; role assignment has member XOR token with a DB check constraint.

Later: P1.5 chat groups/messages/decisions/summaries/sources/cursors; P2 columns/cards/documents/document_versions; P2.1 sprints; P4 pages/backlinks. These are conceptual names from the source spec; confirm physical table names/relations against accepted schema and slice before migration.

## Migration policy

1. Update Drizzle schema in `packages/db/src/schema/`.
2. Run `pnpm db:generate`; review SQL.
3. Commit SQL and Drizzle metadata.
4. Prove migrations apply from empty DB in CI.
5. Never edit merged migration; fix forward with a new migration.
6. Rebase on latest `dev`; regenerate sequencing after another migration lands.
7. Future core schema evolution uses expand/backfill/contract across releases; no same-release destructive replacement.
8. Seed is idempotent and separate from migrations.

## Transactions and concurrency

Db port must expose real transaction runner using one connection with BEGIN/COMMIT/ROLLBACK. Publish realtime only after transaction commits. Cursor updates are monotonic. Message ordering/catch-up needs a concurrent insert test; do not assume a sequence ID alone guarantees a correct feed boundary.

## Test database

Use `apps/server/docker-compose.test.yml`: Postgres 17, loopback-only test DB `avuny_hub_test`. Never point tests at shared or production DB.

```bash
pnpm test:db:up
pnpm test:int
pnpm test:db:down
```

## Schema review checklist

- [ ] Tenant key/FK/index present where required.
- [ ] Uniqueness scopes correct (global username, tenant project key, token hash, per-project card key/sequence).
- [ ] Member XOR token is enforced in DB.
- [ ] Referenced scope belongs to tenant.
- [ ] Immutable messages, decisions and versions cannot be destructively modified through ordinary APIs.
- [ ] Archive vs hard delete semantics explicit.
- [ ] Transaction boundaries cover related state changes.
- [ ] Other-tenant and sibling-scope isolation tests exist.
