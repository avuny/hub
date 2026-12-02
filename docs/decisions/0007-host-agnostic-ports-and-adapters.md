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
