# P1-WEB-01 — Web foundation: UI kit, theme, API client, auth wiring and e2e

| Field | Value |
|---|---|
| GitHub issue | [#13](https://github.com/avuny/hub/issues/13) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After scaffold #3; no server endpoint needed for foundation. |

## Outcome and bounded scope

Set up Tailwind 4/shadcn-style UI blocks, semantic light/dark theme, TanStack routing/shell, registry-driven sidebar, OpenAPI-generated client/React Query hooks, auth/permission snapshot wiring, en/ar locale switch and Playwright smoke. Shell stays generic; Hub wiring separate.

## Acceptance criteria

Responsive 360/1280, en/ar; deterministic codegen and CI freshness; Playwright smoke green; shell no Hub imports; theme tokens not scattered hardcoded colors; screenshots attached.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
