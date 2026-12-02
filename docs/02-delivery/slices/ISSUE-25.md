# P15-WEB-01 — Web chat UI over WebSocket

| Field | Value |
|---|---|
| GitHub issue | [#25](https://github.com/avuny/hub/issues/25) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #13/#14 and relevant backend #20–#24. |

## Outcome and bounded scope

Workspace/project chat list and room view with ordered messages, composer, mentions, author tags, reconnect/backoff/since catch-up, visible connection state, side panels for summary/version/source, decisions and permission-gated prompt editor.

## Acceptance criteria

Playwright two-session live update; kill/reconnect socket and message appears once; denied journey; en/ar RTL 360/1280 and accessibility; screenshots; no hard-coded copy.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
