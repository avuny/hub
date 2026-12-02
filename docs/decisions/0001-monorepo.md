# 0001 Monorepo, structure and tooling

Status: accepted. Source: spec 3A, owner's decision (separate repo, same structure as avuny/books).

pnpm workspaces + turbo. `apps/server`, `apps/web`, `packages/{contracts,db,zod,utils,logger,typescript-config,eslint-config}`. Scope `@avuny/hub-*`. Working branch `dev`. TypeScript 5.9, ESM, Vitest, ESLint 9, Prettier. No `apps/mobile` in v1. A UI kit package (`packages/ui`) is added with the first real screens, not before.

Packages export TypeScript source (no build step); `build` in packages means typecheck. The server runs with `tsx`. A deployable bundle is added once hosting is decided (0002).
