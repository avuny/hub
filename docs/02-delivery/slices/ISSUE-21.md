# P15-RT-01 — Realtime chat over WebSockets and both adapters

| Field | Value |
|---|---|
| GitHub issue | [#21](https://github.com/avuny/hub/issues/21) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #17 and #20; use #18 findings for Workers. |

## Outcome and bounded scope

Authenticated realtime endpoint. Contract event shapes, scope filter, publish after commit; Node ws fan-out; Workers DO hibernation-safe. Reconnect replays Postgres from since then live; heartbeat and close/stop on revoke/role change.

## Acceptance criteria

Shared contract suite on both; valid/rejected/revoked auth; mention-only token sees only mentions; no cross-tenant event; reconnect no loss; state loss does not lose durable data.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
