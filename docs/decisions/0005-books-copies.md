# 0005 What was copied from avuny/books

Origin: github.com/avuny/books, branch `dev`, commit `c402544` (2 Dec 2026). Record each copy here (path in hub, path in books, books commit, what changed) so later fixes can be ported.

| Hub path | Books path | Changes |
|---|---|---|
| `packages/contracts/src/core/rbac/rbac.ts` | `packages/contracts/src/role/rbac.ts` | plain string tokens instead of catalog types; organization became tenant; same allow/deny, wildcard, resourceId and `grantsAll` semantics |
| `packages/utils/src/result.ts` | `packages/utils/src/result.ts` | none |
| `packages/logger/src/index.ts` | `packages/logger/src/index.ts` | service name |
| `packages/typescript-config/*`, `packages/eslint-config/base.js` | same paths | scope renamed |
| `.agents/rules`, `AGENTS.md`, `docs/GIT.md`, `docs/TESTING.md` | same names | rewritten and pruned (no ERP rules) |

| `packages/db/src/schema/core.ts` (members, roles, permissions, assignments) | `packages/db/src/schema/access-control/` (`role.ts`, `index.ts`) at dev `f9792354` | pattern copy only: organization became tenant; member/token xor assignment; system roles seeded from the contracts registry instead of code constants; `token_id` has no FK (core never depends on product tables, ADR 0006) |

Not copied yet (P1 copies them, one module per PR, and adds rows here): auth (sessions, JWT, refresh), invitations, activity log, role module and permission checker, i18n helpers, form blocks and shell components.
