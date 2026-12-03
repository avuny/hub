# Rule: core boundary (why the repo is core-shaped)

A shared `avuny/core` will be extracted after hub P1 (`docs/core/CORE-EXTRACTION-PLAN.md`). Extraction is a move, not a rewrite, only if these rules hold now.

Core-shaped locations (the check `pnpm check:core` scans them):
- any folder named `core` under `packages/*/src` or `apps/*/src`
- `apps/web/src/shell/`

Must-never in those locations:
- import from a `hub/` folder, `product.registry`, a product module (`modules/<name>` other than core), or `@avuny/hub-db`
- contain Hub words (project, card, chat, room) or hard-coded sidebar items, labels or routes. Product words arrive through the registry or props.
- read `process.env` directly (take values through ports or props)

Must-always:
- take product data from the registry (`defineProduct`) or injected ports
- use `core_` table names and `tenant_id` for tenancy tables
- keep the tenant a generic concept: `tenant` in code, product label from `productRegistry.tenant.labels`
- keep UI shell pieces (sidebar, tenant switcher, auth, roles, invitations, members, settings screens) free of product text: they take data and callbacks

Where Hub-only code goes: `apps/server/src/modules/<name>/`, `apps/web/src/hub/` and `apps/web/src/features/`, `packages/contracts/src/hub/`, `packages/db/src/schema/hub/`.

Core holds only what every SaaS needs. If a feature is used only by Hub (projects, boards, cards, chat, summaries, pages, MCP), it is a Hub module, even if it looks generic. If unsure, put it in a Hub folder and ask in Fleet Sync.

Copied from avuny/books (auth, RBAC, invitations, activity log, limits): record the books commit in `docs/decisions/0005-books-copies.md` when you copy, and keep the module boundaries the same as in books so the later diff is small.

## Copy rules (issue #29)

What Hub copies from books, per future core package, is the table in issue #29 section 1. Short version of how to copy:

1. One module per PR. Keep file names and relative structure. Mechanical edits only: package scope, organization to tenant, `z` from `@avuny/hub-zod`, ERP-only branches removed.
2. First line of each copied file: `// copied from avuny/books <path> @ <commit>` (or `adapted from ...: <reason>`).
3. Add a row to `docs/decisions/0005-books-copies.md` (hub path, books path, commit, mechanical edits, non-mechanical differences classified as registry field, hook or port, or product concern). Unsure how to classify: ask on Fleet Sync.
4. Core folders hold core only: no Hub words (`workspace`, `chat`) in code, no `process.env`, `node:*`, `cloudflare:*`, `ws`, `pg`. Use ports and Web Crypto.
5. Registry data (permission keys, roles, events, sidebar, labels, scopes, limit values) lives only in `product.registry.ts`.
6. Core tables are `core_*` with `tenant_id`; Hub tables are `hub_*` and never add columns to core tables.
7. Unit tests sit next to the core file and use fakes for ports.
8. Add every new core file to `core.manifest.json` (future package and owning issue). `pnpm check:core` fails on: a core file missing from the manifest, Hub imports, platform APIs, a header whose books path is not in the ledger, Hub words in code. A line with `core-purity-allow` is skipped: use it rarely and say why on that line.
