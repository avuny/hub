# P1-WEB-02 — Web sign-in, workspace switcher and projects

| Field | Value |
|---|---|
| GitHub issue | [#14](https://github.com/avuny/hub/issues/14) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #13; needs #7/#9 endpoints; mocks allowed while blocked. |

## Outcome and bounded scope

Magic-link UI, first-use username, sign-out; workspace switcher/create/invite inbox; project list/create/archive with name/key/template/goal and limit usage. Include loading/empty/error states, permission-aware navigation.

## Acceptance criteria

Playwright sign-in via dev console link, workspace/project creation, limit hit displays message; keyboard forms and field errors; en/ar RTL 360/1280 screenshots; no hardcoded copy.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
