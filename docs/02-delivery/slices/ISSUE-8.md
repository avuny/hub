# P1-SEC-01 — Authenticate middleware, permission service and activity port

| Field | Value |
|---|---|
| GitHub issue | [#8](https://github.com/avuny/hub/issues/8) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #6/#7; use ports from #17. |

## Outcome and bounded scope

One authenticate middleware with session strategy and token strategy placeholder. Implement hierarchical PermissionChecker with allow/deny, escalation guard, 60-second cache/invalidation, ActivityLog port and Limits wiring. Add permissions snapshot endpoint. Check permissions in service before limits/business rules.

## Acceptance criteria

Project A grant has no effect in sibling B; deny beats allow; no match denies; cross-tenant resources 404; escalation fails; revoked assignment applies next request; unknown permission/event keys fail; activity has actor and no secrets.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
