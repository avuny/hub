# P1-AUTH-01 — Human sign-in and sessions

| Field | Value |
|---|---|
| GitHub issue | [#7](https://github.com/avuny/hub/issues/7) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #6 and #17. |

## Outcome and bounded scope

Email magic-link only: request/verify, first-time username, session, refresh, sign-out and `/auth/me`. Link single-use, hashed, 15-minute expiry, rate-limited and non-enumerating. Short-lived HS256 access JWT; refresh secret hash, reuse detection. Use Web Crypto/jose-safe crypto plus Config/Secrets, RateLimiter and EmailSender ports. Console adapter logs dev link; production provider remains open.

## Acceptance criteria

Request/verify/session/me/refresh/sign-out end-to-end; used/expired/tampered links fail; old refresh reuse revokes session family; 429 rate limit; no secret/link in logs. Password/GitHub OAuth out of scope.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
