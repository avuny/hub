# P1-ACCESS-01 — Roles, assignments, members and bot identities API

| Field | Value |
|---|---|
| GitHub issue | [#10](https://github.com/avuny/hub/issues/10) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #8; may run parallel with #9 if files/contracts are coordinated. |

## Outcome and bounded scope

Permission catalogue endpoint; system roles read-only; custom role CRUD; role assignment CRUD at tenant/project/chat-group scope; list human/bot members; create bot identity. Validate permission statements and scope target; enforce escalation and at least one owner; invalidate permission cache on role/assignment change.

## Acceptance criteria

Allow/deny through API; cannot delete assigned role; escalation 403; sibling-project isolation; Bot role matches registry; cross-tenant scope 404; last owner protected; activity events. Tokens/invites/web screens out of this slice.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
