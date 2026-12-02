# Host-Independent Ports and Adapters

**Decision:** D9 / ADR 0007 accepted 2 December 2026. **Final host remains open.**

## Objective and boundary

Hub's business logic and REST API must run without changes on Cloudflare Workers + Durable Objects + Neon or Node + `ws` + PostgreSQL `pg` pool. Workers/DO is the first candidate; Node is fallback. The choice depends on issue #18 evidence.

Services and host-independent routes depend on interfaces in `apps/server/src/core/ports/`. Platform APIs are imported only by `apps/server/src/adapters/{workers,node}/` and entrypoints. `createApp(deps)` builds the same Hono app on either host.

Forbidden outside adapters/entrypoints: `cloudflare:*`, Durable Object classes, `ws`, `pg`, Neon-specific driver imports, `node:*`, direct `process.env` and Worker env bindings.

## Required ports

| Port | Responsibility | Rule |
|---|---|---|
| `Db` | Drizzle client + transaction runner | PostgreSQL remains source of truth; transactions real. |
| `RealtimeHub` | Join, publish, scoped push, close, reconnect | State reconstructable after DO hibernation/Node restart. |
| `Jobs` | Enqueue/schedule idempotent handlers | Durable work cannot depend on process memory alone. |
| `Config` / `Secrets` | Typed config and secret access | Only adapter boundary reads host env/secrets. |
| `EmailSender` | Magic-link/invite delivery | Console/dev + production adapter; provider open. |
| `RateLimiter` | Auth/token/post limits | Host-specific implementation hidden. |
| `Clock` | Testable time | Deterministic expiry/cursor tests. |
| `Limits` | Env-configured quota checks | No hard-coded handler limits. |
| Activity writer | Append actor/action/resource metadata | Transactional consistency where appropriate. |

Exact signatures are fixed by PR #17 and must be reflected in this document and port contract tests.

## RealtimeHub semantics

Authenticate before accepting connection. Validate tenant and room before join. Filter every event by tenant, room and effective permission. Publish only after DB commit. Delivery is at-least-once, ordered per room; client deduplicates by stable ID. Reconnect replays from PostgreSQL using `since`. Revocation/role changes stop protected delivery and close where possible. No authoritative message/cursor/summary state lives only in DO or Node memory.

## Host comparison

| Concern | Workers candidate | Node fallback |
|---|---|---|
| HTTP | Worker running shared Hono app | `@hono/node-server` |
| Realtime | Durable Object + Hibernation WebSocket API | `ws` + in-process fan-out |
| Database | Neon through Hyperdrive or compatible driver (spike decides) | `pg` pool |
| Jobs | Cron Triggers / DO alarms / Queues | in-process scheduler or PostgreSQL-backed queue |
| Config | Worker bindings/secrets | `process.env` adapter |

## Evidence required from #18

1. Hibernating room with at least two clients resumes without losing required state.
2. Auth on WebSocket upgrade, scope/tenant checks, revoke behaviour.
3. Real PostgreSQL query and multi-statement transaction from Workers; exact driver/config and latency.
4. CPU measure for representative 2 KB message, JWT verification, DB query and fan-out to 20 sockets; compare plan allowances and explain any untested point.
5. Shared RealtimeHub contract suite on spike adapter.

Report at `docs/spikes/DO-SPIKE.md`. Khaled selects host and updates ADR 0007. Successful compile/emulator run is not production evidence.

## Adapter completion gate

- Port interfaces/testkit committed.
- Node and Workers skeleton compile.
- Shared realtime contract suite passes on both or limitation is documented/approved.
- Purity tests detect forbidden imports.
- Health route/test suite work on both entrypoints.
- Port semantics match code.
