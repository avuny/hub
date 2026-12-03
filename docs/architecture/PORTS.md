# Host-agnostic architecture: ports and adapters

Owner decision D9 (2 Dec 2026, see `docs/spec/DECISIONS-SINCE-V2.0.md` and ADR 0007). Hub must run on either host by swapping adapters, with no change to business logic or the REST API:

| | Host A: Cloudflare (first choice) | Host B: Node (fallback) |
|---|---|---|
| HTTP | Worker running the Hono app | `@hono/node-server` running the same Hono app |
| Realtime | Durable Objects, Hibernation WebSocket API | plain `ws` server, in-process rooms |
| Database | Postgres on Neon (via Hyperdrive or Neon driver, decided by the spike) | Postgres through a `pg` pool |
| Jobs | Cron Triggers and DO alarms (or Queues) | in-process scheduler or Postgres-backed queue |
| Config | Worker env bindings and secrets | `process.env` |

The host choice is still open. Workers plus Durable Objects is tried first (spike issue), Node is the fallback. WebSockets are a hard requirement on both.

## Rules
1. **Business logic and the REST API talk only to ports.** Services receive ports as arguments (`deps.ts`), never import a platform API. The HTTP layer is Hono (runs on both hosts); no Express, no Node-only middleware, no `node:` imports outside adapters unless the adapter folder is Node-only.
2. **Only adapters import platform APIs** (`cloudflare:workers`, `DurableObject`, `ws`, `pg`, `@neondatabase/serverless`, `node:*`, `process.env`). Adapters live in `apps/server/src/adapters/{workers,node}/`. Ports live in `apps/server/src/core/ports/` (core-shaped, no hub imports). Entry points: `src/entry.workers.ts`, `src/entry.node.ts`; each wires adapters into `createApp(deps)`.
3. **Postgres is the only source of truth.** Realtime state is a delivery layer. Anything a client needs after a reconnect or a DO eviction is rebuilt from Postgres (messages by id, cursors, summaries). Never keep authoritative state only in memory or only in DO storage.
4. **Shared contract tests run against both realtime adapters** (and the Db and Jobs adapters where practical). One test suite in `apps/server/src/core/ports/testkit/`, run by each adapter's test file. A new adapter is done when the suite passes.
5. **Lowest common denominator.** If a feature needs something only one host has (DO alarms, Node worker threads), it goes behind a port first and the port gets an implementation for both hosts, even if one is a documented no-op.
6. **Edge code stays thin.** CPU time on Workers is limited (Free plan 10 ms per request per the Workers limits page; the spike checks the Durable Objects figure). No heavy work in the request path; defer to jobs.

## Ports

All port methods return `Result<T,E>` or throw only for programmer errors. Types live in `packages/contracts` when they cross the wire, otherwise next to the port. Signatures below are fixed by issue #17's PR; sketches became real code in `apps/server/src/core/ports/`.

### RealtimeHub (`realtime-hub.port.ts`)
Push layer for chat and board events. Host-agnostic structural `RealtimeSocket` (`send`, `close`); the port never names `ws` or the Workers WebSocket.
- `join(input: { socket, principal, scopes, since?, expiresAt? }): Promise<JoinResult>`: registers a connection after the adapter authenticated the upgrade (session or `brm_` token, same code path as REST). Returns the `RealtimeConnectionState`: serializable, small, everything needed to resume after a DO eviction (attachment on Workers, connection object on Node).
- `publish(event): Promise<void>`: called by services after the DB transaction commits. `event` = `{ tenantId, type, id, roomId?, projectId?, payload, mentions? }`. Ordered per room by the Postgres message id. At-least-once; clients dedupe by id. Scope routing: `tenant` = read_all, `project`/`room` narrower, `member` = read_mentioned, `token` = that token's connection.
- `pushToScope(scope, event): Promise<void>`: deliver to every connection whose scope covers `scope` (tenant > project > room > member/token).
- `close(target: { connectionId | tokenId | memberId }, reason): Promise<void>`: token revoke, expiry, role change.
- Reconnect: the client sends `since` (last message id); the REST cursor endpoints replay from Postgres (the port holds no replay storage) and the adapter records `since` as `lastSeenId`. Tenant check on join and on every delivered event; no cross-tenant event ever.
- Reference implementation `InMemoryRealtimeHub` (`memory-realtime-hub.ts`, in core, no platform imports): in-process rooms; `simulateStateLoss()` is the hibernation proof the contract suite uses. The Node adapter uses it as is; the Workers skeleton (`adapters/workers/room-hub.ts`) extends it with attachment persistence, and `adapters/workers/realtime.ts` wires it to the Hibernation WebSocket API (join and attachment on upgrade, rebuild from attachments in the constructor, drop on close and error; upgrades are refused until #8 supplies authentication). `realtime.test.ts` covers that class against fakes for the Workers runtime; real hibernation is the #18 spike.

### Db (`db.port.ts`)
- `getDb(): TDatabase` (Drizzle) for plain queries; `transaction(run: (tx) => Promise<T>): Promise<T>` with real BEGIN/COMMIT/ROLLBACK on one connection. `TDatabase` is bound by the composition root so core never imports `@avuny/hub-db`.
- Migrations are run by a Node script (`pnpm --filter @avuny/hub-db migrate`), never from the Worker.
- Adapters: `node` = the repo's postgres.js client (ADR 0002; the issue sketch said "`pg` pool", the repo standardised on postgres.js, which gives the same pool and real transactions; recorded in ADR 0007). `workers` = stub until the spike (Neon driver or Hyperdrive, ADR 0007 "Open").

### Jobs (`jobs.port.ts`)
- `enqueue(name, payload, { delaySeconds? })`, `schedule(name, cronOrAt)`, `register(name, handler)`. Handlers registered once in the composition root, idempotent. Node adapter: in-process scheduler (Date one-shots and `@every <seconds>s` intervals; full cron lands with the jobs feature). Workers adapter: stub until the spike.

### Config and Secrets (`config.port.ts`)
- One zod `EnvSchema` lives here; `Config.get(key)` is typed by it. `Secrets` is the same shape for values that must never be logged. Adapters read the raw source (Node env / Worker env bindings) and parse once. Limits come from the existing `Limits` port, which reads resolved limit values from the registry plus env. Business code never reads raw env.

### Other ports
`RateLimiter` (`rate-limiter.port.ts`, fixed window; in-memory on Node, DO or Postgres on Workers), `Clock` (`clock.port.ts`, `createSystemClock`), `Limits` (existing `core/limits`), `EmailSender` (issue #7), activity log writer. Same rule: interface in `core/ports`, implementations in adapters.

## Where things go

```
apps/server/src/
  core/ports/            interfaces, testkit/ (shared contract tests)
  core/...               core-shaped services (no hub imports)
  modules/<name>/        hub modules (services take ports)
  adapters/workers/      realtime (DO class + room-hub), db stub, jobs stub, config, wrangler.jsonc
  adapters/node/         realtime (ws), db, jobs, rate-limiter, config
  app.ts                 createApp(deps): Hono app, host independent, ports as arguments
  entry.workers.ts, entry.node.ts   wire adapters into createApp
```

## Done checklist for a port or adapter PR
- [x] Interface in `core/ports` with tests in `testkit`
- [x] Adapter for both hosts, or a documented stub with an issue (Workers Db and Jobs: spike #18)
- [x] `pnpm check:core` extended: services and `core/` never import `adapters/`, platform APIs or raw env (fixture-backed test)
- [x] A lint or check that `adapters/` imports do not leak into `modules/` and `core/` (same check)
- [ ] ADR 0007 updated with any decision the PR made
