# 0005 What was copied from avuny/books

Origin: github.com/avuny/books, branch `dev`. Every copy is listed here so later books fixes can be ported and so extraction into `avuny/core` is mechanical. Rules for copying: issue #29 and `.agents/rules/05-core-boundary.md`. `pnpm check:core` reads this file: a `copied from` or `adapted from` header in a core file must name a books path that is listed in the "Books path" column below.

Header format, first line of every copied file: `// copied from avuny/books <path> @ <commit>` (or `// adapted from avuny/books <path> @ <commit>: <reason>` when rewritten).

Difference classes (input to extraction phase 0): `registry field` (data that moves to `product.registry.ts`), `hook or port` (an injected dependency instead of a platform API), `product concern` (stays in the product).

## Ledger

| Hub path | Books path | Books commit | Mechanical edits | Non-mechanical differences |
|---|---|---|---|---|
| `packages/contracts/src/core/rbac/rbac.ts` | `packages/contracts/src/role/rbac.ts` | c402544 | organization became tenant | hook or port: plain string tokens instead of catalog types (the catalog is derived from the registry); same allow/deny, wildcard, resourceId and `grantsAll` semantics; `resourceId` takes a candidate list for hierarchy scopes |
| `packages/utils/src/result.ts` | `packages/utils/src/result.ts` | c402544 | none | none |
| `packages/logger/src/index.ts` | `packages/logger/src/index.ts` | c402544 | service name | none |
| `packages/typescript-config/*` | `packages/typescript-config/*` | c402544 | package scope renamed to `@avuny/hub-*` | none |
| `packages/eslint-config/base.js` | `packages/eslint-config/base.js` | c402544 | package scope renamed to `@avuny/hub-*` | none |
| `AGENTS.md`, `docs/GIT.md`, `docs/TESTING.md`, `.agents/rules/*` | `AGENTS.md`, `docs/GIT.md`, `docs/TESTING.md`, `.agents/rules/*` | c402544 | none | product concern: rewritten and pruned (no ERP rules) |

## Differences

Deliberate deviations from books that apply to all copies, so they are not repeated per row:

- Magic link only. No passwords, OTP, forgot or reset password, or mobile platform (owner choice Q8). Magic link is new code in the same shape as books' auth.
- No plan, subscription or billing code. Books has none yet. Hub keeps the `Limits` port with an env backend (class: hook or port). The port and its types belong to `@avuny/core-plans` (core plan section 4, owner decision 3 Dec 2026); the env backend that reads Config is a Hub adapter and stays out of core.
- No sidebar database table in P1. Books stores sidebar items in a table and the core plan lists `core_sidebar`; Hub reads them from `product.registry.ts` in code (class: registry field). Deviation recorded in `docs/decisions/README.md`.
- No platform admin in Hub (spec 3F). Names starting `core_platform_` stay reserved.
- One table for identity and member (ADR 0006).
- Services get a transaction-capable repository port; books' HTTP driver has no real transactions (class: hook or port).
- Crypto goes through Web Crypto so it runs on both hosts (ADR 0007).

## Not copied yet

P1 copies these one module per PR and adds rows above: auth sessions (#7, #8), invitations (#12), activity log, role module and permission checker (#8, #10), tenancy (#6, #9), i18n helpers, form blocks and shell components (#13 to #15).

Last checked books `dev` head when writing this format: `f979235` (3 Dec 2026). Rows record the commit each file was actually copied from.
