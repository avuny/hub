# Invites: module spec

> Invite a person into a workspace with a role at a scope, by email link or by username.

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | planned |
| Phase | P1 |
| Issue | #12 |
| Hub spec | docs/spec/HUB-SPEC.md sections 3B rule 4, 4.4, 11, 12 item 6 |
| Registry keys | `invite:member` (declared on the `member` module); events `invite.sent`, `invite.accepted`, `invite.revoked`, `member.invited`; new event `invite.declined` |
| Core-shaped | yes (`apps/server/src/core/invites/`, table `core_invitations`) |
| Depends on | auth (sessions, `EmailSender`, `RateLimiter`), members-identities, roles, role-assignments, limits port |

## 0. Reading order
`AGENTS.md`, [P1-CONVENTIONS.md](../P1-CONVENTIONS.md), the auth SPEC (R1 to R13), this file sections 1 to 6. Books reference: the `organization-invitation` module and web `invitation-module` (read on books `dev`, record the commit in `docs/decisions/0005-books-copies.md`).

## 1. Goals and non-goals
Goals: someone with `invite:member` invites by email (single-use expiring link, creates the account if needed) or by username (in-app pending invite for an existing user). Accepting applies the chosen role at the chosen scope. Invites count against the member limit. Pending invites can be revoked.
Non-goals: bulk invites, resend, invite as owner, invite links without an email, domain allow lists, GitHub invites.

## 2. Domain model and boundaries
Owns `core_invitations`, the accept flows and the invitee inbox. Uses members (`createHumanMember`), role-assignments (`createForMember`), auth (session creation for the email path, same function as magic link verify), roles (role lookup), `EmailSender`. Exposes `revokePendingCreatedBy(memberId)` and `countPending(tenantId)` (members module and limits report use them).

## 3. Lifecycle and status model
`pending` then one of `accepted`, `revoked`, `declined` (username invites only). `expired` is derived: `pending` and `expires_at` in the past (default TTL 7 days); the Jobs sweep `invites.expire` marks them `expired` daily. Terminal states never change.

## 4. Business rules
- R1. Body: `{ roleId, scopeType, scopeId?, email | username }`, exactly one of `email` and `username`. Email is trimmed and lowercased and must be a valid address; username must match the username rule (auth R1).
- R2. Create service order: `invite:member` at tenant scope (403 first, so a caller without it learns nothing about usernames), then the escalation guard for the role's allow statements at the target scope (auth R20), then scope and role existence (`404 scope_not_found`, `404 role_not_found`), then the member limit, then business rules.
- R3. Limit: `members_per_workspace` against active members plus pending (not expired) invites. A pending invite holds a slot, so accepting it does not need another capacity check.
- R4. Business rules at create: the email or username must not already belong to an **active** member (`409 already_member`); no other pending invite for the same email or username in the workspace (`409 invite_pending`); a username invite for a username that has no account is `404 user_not_found` (clear error, the caller holds `invite:member`); the role must not be an owner-only grant (there is none in P1; owners cannot be invited).
- R5. Email invite: generate 32 random bytes (base64url), store the SHA-256 in `token_hash`, expiry now plus 7 days, send through `EmailSender` an email with the link `${WEB_APP_URL}/invite?token=...`. The link and the token are never returned by the API, never logged outside the dev console sender, never in activity metadata. If sending fails the invite is not created and the call returns `502 email_failed` (rolled back). Add `502` to the `ErrorMap` status union in `apps/server/src/core/http/handle-result.ts` (currently 400, 401, 403, 404, 409, 422, 429, 500).
- R6. Email accept `POST /invites/accept` `{ token, username? }` (no session required; possession of the link proves control of the email). Steps in one transaction: lookup by hash, the invite must be `pending` and not expired, otherwise a single `404 invite_invalid` for unknown, used, revoked, declined and expired (same message). Account: find the user by the invite email; none: a username is required (`422 username_required`, nothing consumed) and must be free (`409 username_taken`, nothing consumed) then the user is created. Then create or reactivate the human member (name = username; name collision with a bot: `409 member_name_taken`, nothing consumed), apply the role assignment at the scope (scope gone or project archived since: `409 scope_unavailable`, nothing consumed), set `accepted`, write `invite.accepted` (actor = the new member). Then create a session exactly like a magic link verify and return `{ accessToken, expiresIn, user, workspaceId }` with the refresh cookie.
- R7. If the caller of `/invites/accept` has a session for a **different** user than the one the email maps to, the response is still the new session for the email's user (the link decides); the old session is untouched (decision I3).
- R8. Username invite flow (session required): `GET /me/invites` lists pending, unexpired invites addressed to the caller's username: `{ id, workspace: { id, name }, role: { id, key, name }, scope: { type, id, label }, invitedBy: { name }, expiresAt }`. `POST /me/invites/{id}/accept` does the R6 steps without the account part and without creating a session. `POST /me/invites/{id}/decline` sets `declined` and writes `invite.declined`. An invite id that is not addressed to the caller, or not pending: `404 invite_not_found` (an expired one: `409 invite_expired`).
- R9. Re-accepting is impossible (status check inside the transaction with a row lock).
- R10. Revoke `DELETE /workspaces/{wid}/invites/{id}`: `invite:member`, only `pending`; sets `revoked` and writes `invite.revoked`. Terminal invite: `409 invite_not_pending`. Other workspace: `404 invite_not_found`.
- R11. List `GET /workspaces/{wid}/invites` needs `invite:member`; default `status=pending`, optional `status` filter (pending, accepted, revoked, declined, expired). Items never include `token_hash`. Email is shown (the caller holds `invite:member`).
- R12. The inviter's authority is checked at create time only. If the inviter is later removed, their pending invites are revoked (members R6). If a role is edited after the invite, the invitee gets the role's statements at accept time (the role id is stored, not a copy).
- R13. Rate limits (defaults): create 20 per hour per member, accept (email) 10 per 15 minutes per IP, both through `RateLimiter`; over the limit `429 rate_limited`. Counts include failures.
- R14. Email invite for an address that already has an account is allowed: the accept flow signs that user in (R6) with no username needed.
- R15. Activity: `invite.sent` `{ inviteId, roleId, scopeType, scopeId, channel: "email" | "username" }` (no email address, no token), `member.invited` `{ kind: "human", name }` at accept together with `invite.accepted` `{ inviteId }`, `invite.revoked`, `invite.declined`.
- R16. Email language: the inviter's account `locale` (decision I4).

## 5. Database
`core_invitations`
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| tenant_id | uuid not null | index |
| role_id | uuid not null fk core_roles | restrict delete |
| scope_type, scope_id | text, uuid | as role-assignments |
| email | text null | lowercase |
| username | text null | lowercase |
| token_hash | text null unique | email invites only |
| status | text not null default `pending` | check in (`pending`,`accepted`,`revoked`,`declined`,`expired`) |
| expires_at | timestamptz not null | |
| created_by_member_id | uuid not null | |
| accepted_by_member_id | uuid null | set on accept |
| accepted_at, revoked_at, declined_at | timestamptz null | |
| created_at | timestamptz | |
Checks: exactly one of `email` and `username` not null; `token_hash` not null iff `email` not null. Partial unique indexes: `(tenant_id, email)` and `(tenant_id, username)` where `status = 'pending'`. Index `(username, status)` for the invitee inbox. Issue #6's column list has no `declined` status or timestamps: add them in that migration (decision C9).

## 6. Contracts and API
Schemas in `packages/contracts/src/invites/`: `InviteSchema { id, role, scopeType, scopeId, email?, username?, status, expiresAt, createdAt, createdBy: { id, name } }`, `CreateInviteBodySchema`, `AcceptInviteBodySchema { token, username? }`, `MyInviteSchema`. Errors: `invite_not_found` 404, `invite_invalid` 404, `invite_expired` 409, `invite_not_pending` 409, `invite_pending` 409, `already_member` 409, `user_not_found` 404, `username_required` 422, `username_taken` 409, `member_name_taken` 409, `scope_unavailable` 409, `scope_not_found` 404, `role_not_found` 404, `escalation_denied` 403, `email_failed` 502, `limit_reached` 409, `rate_limited` 429.

| Method and path | Auth | Success | Errors |
|---|---|---|---|
| `GET /workspaces/{wid}/invites` [listInvites] | `invite:member` | 200 `{ items }` | 401, 403, 404 |
| `POST /workspaces/{wid}/invites` [createInvite] | `invite:member` + guard | 201 `Invite` | 401, 403, 404, 409, 422, 429, 502 |
| `DELETE /workspaces/{wid}/invites/{id}` [revokeInvite] | `invite:member` | 200 `{ ok: true }` | 401, 403, 404, 409 |
| `POST /invites/accept` [acceptInviteByLink] | none (link) | 200 `{ accessToken, expiresIn, user, workspaceId }` + cookie | 404 `invite_invalid`, 409, 422, 429 |
| `GET /me/invites` [listMyInvites] | session | 200 `{ items }` | 401 |
| `POST /me/invites/{id}/accept` [acceptMyInvite] | session | 200 `{ workspaceId }` | 401, 404, 409 |
| `POST /me/invites/{id}/decline` [declineMyInvite] | session | 200 `{ ok: true }` | 401, 404, 409 |

`POST /invites/accept` and the `/me/invites*` routes are not in issue #12 (it lists only the workspace routes and the `/me` routes); the link accept endpoint is required by "accepting signs the person in" (decision C7).

## 7. Permissions, events and limits
`invite:member` exists (Administrator and owner only by default). Events: existing `invite.sent`, `invite.accepted`, `invite.revoked`, `member.invited`; add `invite.declined` to the `invite` module in `product.registry.ts` and update `events.lock.json`. Limit `members_per_workspace`. Jobs: `invites.expire` daily.

## 8. UI
Issues #14 and #15. Members page: "Invite" dialog (email or username toggle, role select, scope select, shows "N of M members"), pending list with revoke. Link landing page `/invite?token=...`: posts the token, shows the username step if `username_required`, then goes to the workspace. Invitee inbox (entry in the workspace switcher): list with workspace, role, scope, inviter, accept and decline. Copy keys: `invite.create.title`, `invite.by.email`, `invite.by.username`, `invite.pending.title`, `invite.landing.invalid`, `invite.inbox.title`, `invite.errors.already_member`, `invite.errors.invite_pending`, `invite.errors.user_not_found`, `invite.errors.escalation_denied`, `invite.errors.limit_reached`. Dev: the link is in the server console (console `EmailSender`); e2e reads it from there. States: empty inbox, expired invite, loading, rate limited.

## 9. Acceptance criteria
- AC1. Email invite: single-use link, expires after 7 days, accept applies the role at the scope, creates the account when needed and returns a session (R5, R6, spec 12.6).
- AC2. Used, expired, revoked, declined and tampered links all return the same `404 invite_invalid` (R6, R9).
- AC3. Username invite creates a pending in-app invite for an existing user; accept applies the role; decline sets `declined` (R8, spec 12.6).
- AC4. Unknown username: with `invite:member` a clear 404 `user_not_found`; without it, 403 before any lookup (R2, R4).
- AC5. Pending invites plus members count against the limit; accept does not need another slot; revoke frees one (R3, spec 12.6).
- AC6. Escalation guard: cannot invite into a role you do not hold at that scope (R2, spec 12.3).
- AC7. `already_member` and `invite_pending` conflicts (R4).
- AC8. Accept is atomic: a failed step (`member_name_taken`, `scope_unavailable`, `username_taken`) leaves the invite pending and creates no member, no assignment (R6).
- AC9. Concurrent double accept creates exactly one member (R9).
- AC10. The link, token and token hash never appear in API responses, activity metadata or logs (R5, R15, spec 12.8).
- AC11. Rate limits give 429 on create and accept (R13).
- AC12. Removed member who is re-invited is reactivated with the same member id (members AC9).
- AC13. Removing the inviter revokes their pending invites (R12).
- AC14. A project-scoped invite makes the person a member who sees only that project (end to end with projects, spec 12.4).
- AC15. Another workspace's invite id gives 404 on revoke; a user cannot see or act on invites addressed to another username (R8, R10, spec 12.7).
- AC16. Email send failure rolls back the invite (R5).
- AC17. Sweep marks overdue pending invites `expired` and they stop counting toward the limit (section 3, R3).

## 10. Open decisions
| ID | Decision | Default | Status |
|---|---|---|---|
| I1 | Invite TTL 7 days (spec 4.4) | as written | confirmed in spec |
| I2 | No resend endpoint: revoke and invite again | as written | open |
| I3 | Link accept signs in the email's user even when another session exists | as written | open |
| I4 | Invite email language is the inviter's locale | as written | open |
| I5 | Production email provider (see auth A3) | console in dev | open, blocks production only |
