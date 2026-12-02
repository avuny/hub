# Implementation Rules for Agents

Root `AGENTS.md` and `.agents/rules/` remain binding and may be stricter. This is a concise engineering summary.

## Architecture/contracts

1. Contracts first: API/MCP request, response, error and event shapes in `packages/contracts`.
2. Contracts import no server/web/Node/DOM/DB code.
3. Only `apps/server` imports `@avuny/hub-db`.
4. One registry: `packages/contracts/src/product.registry.ts` owns permissions, activity events, sidebar, system roles and limit metadata; derive catalogues.
5. Add en/ar labels for every visible registry entry.
6. Import `z` from `@avuny/hub-zod`.
7. Keep current TS import conventions (`.js` relative server imports if configured); inspect config/reference module.

## Server

1. Route → service → repository. Routes do not query Drizzle or own business logic.
2. Services are closure/factory modules with injected dependencies; use `Result<T,E>`, `ok` and `fail`.
3. Check auth/permission → limits → business rules. Fail closed.
4. Permissions are checked in services, not only routes/UI.
5. Every query is tenant filtered; cross-tenant resources return 404.
6. Mutations write activity event; publish realtime only after commit.
7. Use ports for Db, realtime, jobs, config/secrets, email, rate limit, clock and limits.
8. Platform APIs and direct environment access stay inside adapters/entrypoints.

## Data/security

Use `core_` only for approved core-shaped tables and `hub_` for product tables; tenant key is `tenant_id`. Enforce invariants with FK/check/unique constraints and transactions. Never store plaintext token/magic/invite/refresh secrets or log credentials. Messages, decisions and version rows are append-only as specified. Token cannot exceed owner's permissions. Validate scope/resource ownership.

## Web

Keep generic shell free of Hub imports. API through generated client in feature adapter. Views presentational; containers handle query/navigation. No hard-coded strings/theme colors; use locales and semantic theme. Use logical CSS and inspect RTL. Include loading/empty/error/denied states.

## Change control

Do not silently change a spec/decision, event names or phase scope. Material product/architecture changes need owner decision/ADR. No implementation before approved phase/issue. Never claim completion without evidence and status update.
