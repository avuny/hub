# Host ports and adapters: module spec

> Source of truth: `docs/architecture/PORTS.md` (signatures fixed by the #17 PR). This file tracks the module-shaped facts.

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | built (PR open) |
| Phase | P1 (first server task, before #7 and #8) |
| Issue | #17 (spike #18) |
| Hub spec | none; owner decision D9 in docs/spec/DECISIONS-SINCE-V2.0.md, `docs/architecture/PORTS.md`, ADR 0007 |
| Registry keys | none |
| Core-shaped | yes (`apps/server/src/core/ports/`; adapters in `apps/server/src/adapters/`) |
| Depends on | none; modules and ports depend on it |

## 1. Goals and non-goals
Goals: business logic and the REST API talk only to ports (RealtimeHub, Db, Jobs, Config, Secrets, RateLimiter, Clock); only `adapters/{node,workers}/` import platform APIs; shared RealtimeHub contract suite runs against both adapters; `createApp(deps)` is host-independent; the purity check enforces all of it.
Non-goals: chat features, a production Workers deploy, the final host choice, the Workers Db/Jobs adapters (spike #18).

## 2. Domain model and boundaries
`core/ports/` owns the interfaces, the one env schema, the reference `InMemoryRealtimeHub` and the shared contract suite (`testkit/`). `adapters/node/` owns the real Node implementations and is wired in `entry.node.ts`. `adapters/workers/` owns the skeleton (room hub with attachment persistence, thin Durable Object, config from Worker env, loud Db/Jobs stubs, `wrangler.jsonc`) wired in `entry.workers.ts`.

## 4. Business rules
- R1: business code (`core/`, `modules/`) never imports `adapters/`, `cloudflare:*`, `ws`, `pg`, `@neondatabase/*` or `node:*`, and never reads raw env. Enforced by `scripts/check-core-purity.mjs` with a fixture-backed test.
- R2: no cross-tenant event is ever delivered; the tenant is checked on join and on every publish (`scopeCoversEvent`).
- R3: connection state that must survive hibernation is JSON-serializable and small; proven by the contract suite's drop-in-memory-state case.
- R4: Postgres is the only source of truth; the realtime port holds no replay storage (REST cursors replay).
- R5: Workers stubs fail loudly ("not implemented: pending the spike (#18)"), never silently.

## 9. Acceptance criteria
- AC1: `pnpm typecheck lint test check:core` green; `pnpm test:int` green in CI (no database on the build box).
- AC2: the RealtimeHub contract suite passes on the Node adapter and the Workers skeleton.
- AC3: the purity check fails on a fixture that imports `ws`, `node:fs` or reads raw env.
- AC4: the health route works on both entries.
- AC5: PORTS.md, ADR 0007, PROGRESS.md and the registry row updated.

## 10. Open decisions
- Workers Db adapter (Neon driver vs Hyperdrive): spike #18, ADR 0007 "Open". Do not block.
- Workers Jobs adapter (Cron Triggers vs DO alarms vs Queues): spike #18. Do not block.
