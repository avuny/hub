# P15-SUM-01 — Verifiable summaries written by bot token; no LLM in Hub

| Field | Value |
|---|---|
| GitHub issue | [#23](https://github.com/avuny/hub/issues/23) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #20 and #22. |

## Outcome and bounded scope

Versioned summary entries with goal/decisions/questions/owners/blockers; each cites source message IDs. Editable prompt config with version; pending messages after coverage boundary; PATCH with baseVersion; proposals and verify. Bot with write:summary writes. No LLM client/key.

## Acceptance criteria

Bad/cross-room source or quote rejected; coverage never decreases; immutable versions/stale conflict; configure:summary increments prompt version; verify respects read_history; no LLM code/key/network.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
