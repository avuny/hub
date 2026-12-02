# P15-CHAT-01 — Chat groups and messages REST API

| Field | Value |
|---|---|
| GitHub issue | [#20](https://github.com/avuny/hub/issues/20) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #19, #8 and #11. |

## Outcome and bounded scope

Workspace/project room CRUD/archive, message post/list/read by since/limit, mentions, read_all/read_mentioned/read_history and publish via RealtimeHub after DB commit. REST works without socket. Enforce tenant/project association, quota and permissions.

## Acceptance criteria

401/403/404/409 and scope filtering; revoked token; sibling project isolation; since catch-up ordered/no duplicates; publish once after commit and never after rollback; OpenAPI/client generated.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
