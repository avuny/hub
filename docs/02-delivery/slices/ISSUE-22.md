# P15-DEC-01 — Pinned decisions list per room

| Field | Value |
|---|---|
| GitHub issue | [#22](https://github.com/avuny/hub/issues/22) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #20. |

## Outcome and bounded scope

Append-only decisions with title/body and required source message from same room; list/get and supersede link; no edit/delete. Gate write by `write:decision`; activity event and publish after commit.

## Acceptance criteria

401/403/404; cross-room source rejected; no update/delete route; superseding works; event once after commit; OpenAPI regenerated.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
