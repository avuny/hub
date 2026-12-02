# P1-TOKEN-01 — Scoped `brm_` tokens and token auth strategy

| Field | Value |
|---|---|
| GitHub issue | [#11](https://github.com/avuny/hub/issues/11) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #8 and #10. |

## Outcome and bounded scope

Mint/list/revoke/rotate `brm_` + 40 random base62 chars. Show once, store SHA-256 hash only. Token belongs to one member and has its own scoped assignments; effective rights capped by owning member. Support expiry, last_used_at, 120 requests/minute/token and events; fill token auth strategy.

## Acceptance criteria

Secret once/hash only; member permission loss removes token access; cannot mint stronger access; workspace isolation; expiry/revoke 401; rotate invalidates old token; 429 rate limit; no secret in logs/metadata.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
