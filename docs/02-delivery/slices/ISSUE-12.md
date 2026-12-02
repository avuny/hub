# P1-INVITE-01 — Email and username invitations

| Field | Value |
|---|---|
| GitHub issue | [#12](https://github.com/avuny/hub/issues/12) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #7, #8 and #10. |

## Outcome and bounded scope

Invite with role/scope by email or global username. Email link single-use, 7-day expiry, hash-only and delivered via EmailSender; console/dev logs link. Username invite only for existing account, creates in-app pending invite with accept/decline. Pending invites count against member cap; revoke pending; keep accepted history; rate-limit creation/verification.

## Acceptance criteria

Email/username journeys apply role/scope; anti-enumeration for unauthorized callers; expired/revoked/reused links fail; member cap and escalation enforced; activity events recorded.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
