# 0007 Host-agnostic: ports and adapters

Status: accepted (owner, 2 Dec 2026). Host choice: open. Supersedes the default-host part of ADR 0002.

## Context
Chat must use WebSockets (D8). Khaled wants Hub to run on Cloudflare Workers with Durable Objects and Neon, or on Node with plain `ws` and a `pg` pool, and to switch by swapping implementations.

## Decision
Business logic and the REST API (Hono) depend only on ports. Only adapters import platform APIs. Postgres is the only source of truth. Realtime adapters share one contract test suite. Full rules and port list: `docs/architecture/PORTS.md`.

Default host: Workers plus Durable Objects plus Neon is tried first, Node is the fallback. Neither is final until the Durable Objects spike (issue) reports: hibernating room, authentication, a Neon query through Hyperdrive, and the CPU cap on the Workers Free plan.

## Consequences
- ADR 0002 (Node and postgres.js as the runtime) is no longer the only assumption. The scaffold still runs on Node today; the first ports issue adds the Workers entry skeleton.
- No `process.env` or `node:` imports outside adapters. `pnpm check:core` is extended to enforce it.
- Slightly more code up front (ports, two adapter skeletons) in exchange for no rewrite if the host changes.
- Migrations always run from a Node script.

## Open
Which Db adapter on Workers (Neon driver or Hyperdrive with a Postgres driver). The spike answers it and this ADR records it.

## Recorded by the ports PR (#17)
- Exact port signatures are fixed in `apps/server/src/core/ports/` and written back into `docs/architecture/PORTS.md`, as the issue asked.
- Node Db adapter uses the repo's postgres.js client (ADR 0002), not the `pg` package from the issue sketch: same pool, real transactions, one driver in the repo.
- The Workers RealtimeHub runs the shared contract suite today through `WorkersRoomHub` (reference hub plus attachment persistence) in plain vitest; the wrangler-pool run against a real Durable Object is part of the spike (#18).
- `scripts/check-core-purity.mjs` now also enforces the host boundary: `apps/server` code in `core/` and `modules/` never imports `adapters/`, `cloudflare:*`, `ws`, `pg`, `@neondatabase/*` or `node:*`, and never reads raw env. Fixture-backed test in `apps/server/src/core/purity-check.test.ts`.
- The old `src/env.ts` and `src/index.ts` became `adapters/node/config.ts` and `entry.node.ts`; no behaviour change on Node.
