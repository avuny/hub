# P15-DIG-01 — Read cursors and digest

| Field | Value |
|---|---|
| GitHub issue | [#24](https://github.com/avuny/hub/issues/24) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #20, #22 and #23. |

## Outcome and bounded scope

Track per member/token per room cursor; monotonic advance. Digest returns summary, decisions, then messages since cursor subject to read scope and size cap/next pointer. Do not expose another identity cursor.

## Acceptance criteria

Cursor monotonic; digest respects full/mention/summary-only access; another member cursor not readable; tenant isolation; cap/paging correct; OpenAPI regenerated.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
