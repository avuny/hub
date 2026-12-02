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

All port methods return `Result<T,E>` or throw only for programmer errors. Types live in `packages/contracts` when they cross the wire, otherwise next to the port. Sketches below are intent, the first adapter PR fixes exact signatures and records them here.

### RealtimeHub
Push layer for chat and board events.
- `join({ connection, principal, scopes })`: registers a connection after the adapter authenticated the upgrade request (session or `brm_` token, same code path as REST). `scopes` decides rooms and mode (`read_all` or `read_mentioned`).
- `publish(event)`: called by services after the DB transaction commits. `event` = `{ tenantId, roomId, type, id, payload, mentions }`. Ordered per room by the Postgres message id. At-least-once; clients dedupe by id.
- `pushToScope(scope, event)`: deliver to every connection whose scope covers `scope` (tenant, project, room, member, token).
- `close(connectionId | tokenId | memberId, reason)`: used on token revoke, expiry, role change.
- Hibernation-safe state: everything needed to resume a connection (principal, scopes, last seen id, expiry) must be serializable and small, because a DO can be evicted between messages (use the WebSocket attachment on Workers; on Node keep it in the connection object and rebuild it from the token on reconnect). No closure state, no timers that must survive.
- Reconnect: the client sends `since` (last message id); the server replays from Postgres, then continues live.
- Tenant check on join and on every delivered event; no cross-tenant event ever.

### Db
- Connection factory: `getDb(): Database` (Drizzle) for plain queries.
- Transaction runner: `transaction(run: (tx: Database) => Promise<T>): Promise<T>`. Real BEGIN/COMMIT/ROLLBACK on one connection; services must not assume the HTTP-only no-transaction mode that books uses in tests.
- Migrations are run by a Node script (`pnpm db:migrate`), never from the Worker.
- Adapters: `node` = `pg` pool; `workers` = Neon (HTTP for queries, WebSocket pool for transactions as in books) or Hyperdrive; the spike decides and records it in ADR 0007.

### Jobs
- `enqueue(name, payload, { delaySeconds? })` and `schedule(name, cronOrAt)`. Handlers are registered in one place and are idempotent. Used for: expired invites and tokens sweep, magic link cleanup, summary reminders. Adapters: Workers (Cron Triggers, DO alarms or Queues) and Node (in-process scheduler or a Postgres queue).

### Config and secrets
- `Config.get(key)` typed by one zod env schema in `core/ports`; `Secrets` is the same interface for values that must never be logged. Limits come from the existing `Limits` port, which reads `Config`. Never read `process.env` or the Worker `env` outside adapters.

### Other ports already in the plan
`EmailSender` (issue #7), `RateLimiter` (in-memory on Node; DO or Postgres based on Workers), `Clock`, `Limits`, activity log writer. Same rule: interface in `core/ports`, implementations in adapters.

## Where things go

```
apps/server/src/
  core/ports/            interfaces, testkit/ (shared contract tests)
  core/...               core-shaped services (no hub imports)
  modules/<name>/        hub modules (services take ports)
  adapters/workers/      realtime (DO class), db, jobs, config
  adapters/node/         realtime (ws), db, jobs, config
  app.ts                 createApp(deps): Hono app, host independent
  entry.workers.ts, entry.node.ts
```

## Done checklist for a port or adapter PR
- [ ] Interface in `core/ports` with tests in `testkit`
- [ ] Adapter for both hosts, or a documented no-op with an issue
- [ ] `pnpm check:core` extended: services and `core/` never import `adapters/`
- [ ] A lint or check that `adapters/` imports do not leak into `modules/` and `core/`
- [ ] ADR 0007 updated with any decision the PR made
