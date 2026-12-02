# Testing Strategy

## Test layers

| Layer | Purpose | Typical location | Command |
|---|---|---|---|
| Unit | Pure logic, services, transitions, port fakes | `*.test.ts` | `pnpm test` |
| Route integration | Auth/HTTP/DB/tenant isolation | `*.int.test.ts` | `pnpm test:int` |
| Web E2E | User journeys | `apps/web/e2e` | Repository Playwright command |
| Port contract | Same observable behaviour across adapters | `core/ports/testkit/` | Adapter runner |
| Static architecture | Import/purity boundary | scripts/CI | `pnpm check:core` |

## Test database

Documented DB: Postgres 17, `apps/server/docker-compose.test.yml`, loopback-only `avuny_hub_test`. Never point tests at shared/production DB.

## Minimum service tests

Every business rule/state transition; permission allow/deny; escalation/deny precedence; tenant and sibling-scope isolation; limits/env override; commit/rollback; actor/audit metadata; invalid/expired credentials; concurrency for message order/cursor/version conflicts. Use port fakes for unit tests; do not mock away the DB behaviour being proven.

## Route integration matrix

Applicable cases: 200/201, 401 missing/invalid/revoked auth, 403 permission denied, 404 cross-tenant/out-of-scope, 422 invalid input/domain assignment, 409 limit/conflict/stale version, 429 rate limit, activity/realtime publish around commit/rollback. Mark genuinely inapplicable cases rather than mechanically adding them.

## P1 security

Role allow/deny and deny precedence; tenant/project/chat-group hierarchy; sibling project isolation; last-owner guard; escalation on grants/assignments/tokens/invites; token cap/revoke; hash-only and one-time token reveal; magic/invite anti-enumeration; cross-tenant 404.

## P1.5 realtime/chat

Append-only/order; server-parsed mentions; `read_all` vs `read_mentioned` vs summary/full-history; authenticated WebSocket upgrade and tenant isolation; revoke/role-change stop delivery; replay from Postgres without loss; duplicate dedupe; adapter state loss recovery; same-room decision source; summary source/boundary/quote validation; stale version conflict; monotonic cursor and scoped bounded digest.

## Web

Playwright primary and permission-denied journeys; inspect 360/1280 px, en/ar/RTL, keyboard navigation and field errors; verify chat reconnect; ensure no secrets in browser storage/logs. UI PR attaches screenshots.

## Commands

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm check:core
pnpm test:db:up
pnpm test:int
pnpm test:db:down
```

Inspect current `package.json` before assuming scripts have not changed. Low-memory environments may need Turbo concurrency 2.

Record date, command, result and CI/PR evidence in module progress. Green typecheck is not proof of authorization, isolation, UX or feature correctness.
