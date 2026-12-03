# Data model: module spec

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | implemented |
| Phase | P1 |
| Issue | #6 |
| Hub spec | docs/spec/HUB-SPEC.md sections 3B, 3C, 4.1, 10, 11 |
| Registry keys | systemRoles, tenant.scopes, limits in `packages/contracts/src/product.registry.ts` |
| Core-shaped | both (`core_*` identity tables, `hub_*` tokens/projects) |
| Depends on | none (base layer) |

## 1. Goals and non-goals

Goals: the identity and access tables every P1 module builds on, a registry-driven
system-role seed, and test helpers. Non-goals: no API endpoints, no auth flows, no UI
(follow in modules auth #7/#8, members/roles #10, tokens #11, invites #12).

## 2. Domain model and boundaries

Users are global; members join users (or bots) to tenants; roles are system (NULL
tenant, seeded from the registry) or custom; assignments bind a member xor a token to a
role at the tenant or a lower scope (project, chat_group). Sessions, invitations and the
activity log complete the base layer. Tokens and projects are hub product tables.

## 4. Business rules

- R1: a role assignment has exactly one principal: `member_id` xor `token_id`.
- R2: a human member references a user; a bot member does not.
- R3: email and username are unique case-insensitively; usernames match `^[a-z0-9-]{3,32}$`.
- R4: project keys are unique per tenant; templates are `kanban` | `scrum`.
- R5: every table except `core_users` and `core_sessions` has `tenant_id`.
- R6: system-role grants always equal `expandSystemRole(registry)`; drift is removed
  only by a reviewed `seed --apply`.

## 5. Database

See `packages/db/src/schema/core.ts` and `packages/db/src/schema/hub/`. Constraints and
indexes per ADR 0006. Migrations run from an empty database in CI.

## 6. Contracts and API

None. The seed CLI is `pnpm --filter @avuny/hub-server seed [-- --apply]`.

## 7. Permissions, events and limits

The seed materializes `systemRoles` from the registry; no new keys.

## 8. UI

None.

## 9. Acceptance criteria

- AC1: migrations apply from an empty database in CI.
- AC2: R1-R5 hold in integration tests (`apps/server/src/core/data-model.int.test.ts`).
- AC3: the seed is idempotent and a dry-run lists removed grants.
- AC4: `createTestTenant` / `createTestMember` helpers exist for later modules.

## 10. Open decisions

None.
