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
