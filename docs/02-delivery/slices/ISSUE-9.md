# P1-WORK-01 — Workspaces, projects, env limits and activity endpoint

| Field | Value |
|---|---|
| GitHub issue | [#9](https://github.com/avuny/hub/issues/9) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #8; first full module reference pattern. |

## Outcome and bounded scope

Workspace list/create/read/update; projects list/create/read/update/archive; workspace activity endpoint; limits endpoint. Workspace creation creates owner member. Projects have name/key/template/goal; key unique per tenant; template fixed. Limits via `Limits`; archived projects excluded by default from lists.

## Acceptance criteria

CRUD and env-overridden limits work; overflow 409 `limit_reached`; cross-tenant project 404; activity actor/action correct; archived list filtering correct; applicable 401/403/404/409/422 + happy path.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
