# P1-DATA-01 — Core data model, migrations and system-role seed

| Field | Value |
|---|---|
| GitHub issue | [#6](https://github.com/avuny/hub/issues/6) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After scaffold PR #3. Coordinate with #17; can run in parallel. |

## Outcome and bounded scope

Create core tables: users, sessions, tenants, tenant members, roles, role permissions, role assignments, invitations and activity log. Hub P1 tables include tokens and projects. Identity/member is one `core_tenant_members` row for human or bot; bot has no `user_id`. Role assignment targets `member_id XOR token_id`. Add constraints, lookup indexes, idempotent registry-derived role seed, test tenant/member helpers.

## Acceptance criteria

Migrations from empty DB; all tenant-owned tables include `tenant_id` except global user/session; uniqueness/XOR constraints enforced; seed idempotent and dry-run detects removed grants; ADR 0006 records identity/member decision; typecheck/lint/unit/core/integration pass.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
