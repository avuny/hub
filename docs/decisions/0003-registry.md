# 0003 One product registry, core-shaped folders

Status: accepted. Source: core extraction plan v1.1 sections 2, 5, 12 (owner approved the plan and section 12 on 2 Dec 2026).

- `packages/contracts/src/product.registry.ts` calls `defineProduct()` and is the only product input. Permissions, events, sidebar, system roles, scopes and limits are derived (`derive.ts`).
- `defineProduct` validates at import time (also in CI by tests): unique snake_case keys, sidebar groups exist, grants point at real permissions, every text in en and ar, unique events, core reserved modules present (`tenant`, `member`, `role`, `token`, `invite`, `activity_log`).
- Folders named `core` and `apps/web/src/shell` do not import Hub code; `pnpm check:core` fails CI otherwise.
- `events.lock.json` guards shipped event names.
- Registry sync into the database (seed of system roles and permissions) is built in P1a, following books: plain text storage, dry run before removals.
