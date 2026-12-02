# P1-WEB-03 — Web members, roles, assignments, tokens, invites and activity

| Field | Value |
|---|---|
| GitHub issue | [#15](https://github.com/avuny/hub/issues/15) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #13; needs server #9–#12. |

## Outcome and bounded scope

Member list/bot create; permission catalog role editor with allow/deny; read-only system roles; assignments by tenant/project/chat-group; tokens metadata/create one-time reveal/revoke/rotate; email/username invites and invite inbox; activity viewer. UI hiding is not enforcement.

## Acceptance criteria

E2E create role/assign scope/create bot/mint/use/revoke token; invite journeys; clear escalation errors; secret never in local storage/logs; en/ar RTL screenshots.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
