# P15-DATA-01 — Chat schema and registry: rooms, messages, decisions, summaries, cursors

| Field | Value |
|---|---|
| GitHub issue | [#19](https://github.com/avuny/hub/issues/19) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After P1 gate. |

## Outcome and bounded scope

Add Hub tables/registry for workspace/project groups, append-only messages, decisions, versioned summaries/sources and read cursors. Every table tenant-scoped. Add isolation helpers. Test message-order/catch-up under concurrent inserts.

## Acceptance criteria

Migrations from empty; tenant_id on tables; concurrency test ensures no message is omitted behind an already-read cursor; locales/events lock/system roles correct. Workspace-level group cap 10 remains proposed pending owner confirmation.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
