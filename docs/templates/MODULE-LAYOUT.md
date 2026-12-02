# Where module code goes

For a module named `<mod>` (kebab-case folder, snake_case registry key).

| Layer | Path | Notes |
|---|---|---|
| Registry | `packages/contracts/src/product.registry.ts` | Permissions, events, sidebar, roles, limits. En and ar text. |
| Contracts | `packages/contracts/src/<mod>/` | `constants.ts`, `errors.ts`, `schemas.ts`, `index.ts`. Locales for module text. |
| Tables | `packages/db/src/schema/core.ts` (`core_*`) or `packages/db/src/schema/hub/<mod>.ts` (`hub_*`) | `tenant_id` first. Migrations in `packages/db/drizzle/`. |
| Server | `apps/server/src/modules/<mod>/` (hub) or `apps/server/src/core/<mod>/` (core-shaped) | `<mod>.repository.ts`, `<mod>.service.ts`, `<mod>.errors.ts`, `<mod>.routes.ts`, `deps.ts`, tests beside them (`*.test.ts`, `*.int.test.ts`). |
| Web | `apps/web/src/hub/features/<mod>/` (hub) or `apps/web/src/shell/` (core-shaped) | Routes, components, hooks, en and ar copy in `src/i18n/`. |
| Docs | `docs/modules/<mod>/` | SPEC, IMPLEMENTATION-PLAN, PROGRESS, TEST-PLAN. |

Core-shaped code never imports hub code (`pnpm check:core`). Check how an existing module (for example `apps/server/src/modules/health`) is wired before copying a pattern; this table is the convention, the code is the proof.
