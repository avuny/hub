# Authentication, sessions and authorization core: module spec

> Human sign-in by email magic link, sessions, the `authenticate` middleware, the permission service and the activity log port. Copied and adapted from books where noted, built so the `brm_` token strategy (tokens module) plugs in.

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | planned |
| Phase | P1 |
| Issue | #7 (sign-in), #8 (authenticate, permissions, activity log port) |
| Hub spec | docs/spec/HUB-SPEC.md sections 3F (Authentication, RBAC rows), 4.1, 4.4, 11, 12 items 3, 4, 7 |
| Registry keys | none for sign-in (core auth). Uses `read:tenant` and the whole catalog through the permission service |
| Core-shaped | yes (`apps/server/src/core/auth/`, `core/permissions/`, `core/activity/`; tables `core_*`) |
| Depends on | host-ports (#17: `Config`, `RateLimiter`, `EmailSender`, `Clock`, `Db`), data model (#6) |

## 0. Reading order
`AGENTS.md`, [P1-CONVENTIONS.md](../P1-CONVENTIONS.md), this file sections 1 to 6, then your issue. Decisions in `docs/decisions/` win over the Hub spec. Owner decision Q8 (magic link only, GitHub OAuth later) replaces the spec text that mentions passwords, OTP or GitHub OAuth for sign-in.

## 1. Goals and non-goals
Goals:
- A person signs in with an email magic link and gets a session. Sessions are separate from `brm_` tokens.
- One `authenticate` middleware that accepts a session access token now and the `brm_` token strategy later.
- One permission service that every module uses: hierarchy resolution, owner short-circuit, token cap, escalation guard, cache.
- An `ActivityLog` port and Postgres writer.
- Runs on Workers and Node: Web Crypto and `jose`, never `node:crypto`; config, email and rate limit only through ports.

Non-goals: passwords, OTP, GitHub or other OAuth, mobile sessions, SMS, profile editing, account deletion, MFA, device list UI. Anything else is a follow-up issue.

## 2. Domain model and boundaries
Owns: `core_users`, `core_sessions`, `core_magic_links`, `core_activity_log`; the auth routes; the middleware; `PermissionService`; `ActivityLog` port. Does not own: members, roles, assignments (it only reads them through repository interfaces from those modules), tokens (it defines the strategy interface; `modules/tokens` implements it), workspaces.

Interfaces other modules use:
```ts
interface AuthStrategy {            // core/auth/strategy.ts
  name: string
  matches(authorizationHeader: string | undefined): boolean
  authenticate(req: { header: string; now: Date }): Promise<Result<Principal, "unauthenticated">>
}
interface PermissionService {       // core/permissions/permission.service.ts
  effective(ctx: TenantContext): Promise<EffectiveForRequest>
  can(args: { ctx: TenantContext; key: string; chain: ScopeRef[] }): Promise<boolean>
  require(args: { ctx: TenantContext; key: string; chain: ScopeRef[] }): Promise<Result<true, "forbidden">>
  assertGrantsAll(args: { ctx: TenantContext; statements: PermissionStatement[]; scope: ScopeRef; chain: ScopeRef[] }): Promise<Result<true, "escalation_denied">>
  snapshot(ctx: TenantContext): Promise<MyPermissions>
  invalidate(args: { tenantId: string; memberId?: string }): void   // call after assignment or role change
}
interface ScopeResolver {           // each module that owns a scope type registers one
  type: string                       // "tenant" | "project" | "chat_group"
  exists(tenantId: string, id: string): Promise<boolean>
  chain(tenantId: string, id: string): Promise<ScopeRef[]>   // most specific first, ends with the tenant
}
```
P1 registers `tenant` (workspaces module) and `project` (projects module). `chat_group` is registered by the chat-groups module in P1.5; until then a `chat_group` scope is rejected with `scope_not_found`.

## 3. Lifecycle and status model
- Magic link: `pending` until `consumed_at` is set or `expires_at` passes (15 minutes). Single use.
- Session: `active` until `revoked_at` is set (sign-out, refresh reuse, admin disable) or `expires_at` / `absolute_expires_at` passes.
- User: `active` or `disabled` (disabled users cannot sign in; no endpoint sets it in P1, tests set it directly).

## 4. Business rules
**Sign-in**
- R1. Emails are trimmed and lowercased before any lookup or storage. Usernames match `^[a-z0-9-]{3,32}$`, lowercase, globally unique (Q12), cannot start or end with `-`.
- R2. `POST /auth/magic-link` always answers `202 { "ok": true }` for a syntactically valid email, whether or not the account exists, and whether or not an email was actually sent (rate limited sends are silent too, except the 429 described in R3). It never reveals whether the email or username exists.
- R3. Rate limits (defaults, `Config` keys in section 7): 5 requests per email per hour and 20 per IP per hour. Over the limit: `429 rate_limited`. The email limit counts attempts even for unknown emails so the response shape cannot be used to probe.
- R4. The link carries 32 random bytes (base64url). Only the SHA-256 hash is stored. TTL 15 minutes. The link points to the web app: `${WEB_APP_URL}/auth/verify?token=...`. Verification is a `POST` (not a GET), so mail scanners that open links do not consume it.
- R5. Verify: an unknown, expired, used or tampered token returns the same `401 invalid_magic_link` with the same message. A used token is never accepted again.
- R6. New account: if no user has the email, a username is required, from the request (`username` stored on the link row, validated at request time) or the verify body. Missing: `422 username_required` and the link is **not** consumed. Taken: `409 username_taken` and the link is not consumed. Existing account: any username in the body is ignored.
- R7. Verify success creates a session (R8), sets `last_sign_in_at`, writes no activity row (optional, never tokens or links).
- R8. Session = row in `core_sessions` plus two credentials: an access JWT (HS256, claims `sub` user id, `sid` session id, `iat`, `exp`; default TTL 15 minutes) returned in the JSON body, and a refresh token (32 random bytes base64url) set only as an httpOnly cookie `hub_refresh` (`Secure` unless `NODE_ENV` is not production, `SameSite=Lax`, `Path=/api/v1/auth`). Only the refresh SHA-256 is stored. Refresh TTL 30 days sliding, absolute lifetime 90 days.
- R9. Every authenticated request loads the session row by `sid` (a revoked or expired session fails at once, books pattern). Disabled user: 401.
- R10. Refresh rotates the refresh token: the new hash replaces `refresh_hash`, the old hash moves to `prev_refresh_hash`. Presenting `prev_refresh_hash` is reuse: revoke the session with reason `refresh_reuse` and return `401 invalid_refresh`. Presenting an unknown hash: `401 invalid_refresh`.
- R11. Sign-out revokes the session (reason `sign_out`) and clears the cookie. `GET /auth/me` after that: 401.
- R12. Secrets and links never appear in logs. The console `EmailSender` (dev only) may print the link; the logger redaction list includes `authorization`, `cookie`, `set-cookie`, `token`, `secret`, `refresh`, `link`.
- R13. No `node:*` or `process.env` in services. Hashing uses `crypto.subtle`; random bytes use `crypto.getRandomValues`.

**authenticate middleware**
- R14. Strategy is picked from the `Authorization: Bearer` value: starts with `brm_` goes to the token strategy (stub returning `401 unauthenticated` until the tokens module registers it); anything else goes to the session strategy. No header: 401. Two modes: `user` (principal only, for `/workspaces` and `/auth/me`) and `tenant` (adds `TenantContext` from the `{wid}` path parameter, P1-CONVENTIONS section 3).
- R15. A credential for workspace 1 on a workspace 2 path returns `404 workspace_not_found`. A non-member of a workspace is treated the same way.
- R16. Rate limiting for token principals (120 per minute per token) is wired in the middleware via the `RateLimiter` port; the limit value belongs to the tokens module (R-TOK) and the middleware just calls the strategy's `rateLimitKey`.

**Permission service**
- R17. Effective permission = union of statements of all the member's assignments whose scope is in the check's chain, evaluated with `evaluateInHierarchy` (deny wins across all applicable assignments, no match denies). Owner (`isOwner`) allows everything for session principals.
- R18. Token principal: allowed only if the token's own assignments allow it **and** the owning member's current permissions (owner included) allow the same request. A token has no implicit owner access, even when its member is the owner.
- R19. Not a member / member removed: nothing is allowed (`kind: none`).
- R20. Escalation guard, scope-aware: for each `allow` statement to be granted at scope S, `evaluateInHierarchy(actorAssignments, chainOf(S), { action, resource })` must be true. Role creation or update has no scope, so S is the tenant. `deny` statements are not guarded. Owner passes. The flat `grantsAll` in `rbac.ts` stays as is and is used only for the tenant-level case.
- R21. Bot restriction: a bot member (or a token owned by a bot) cannot receive an allow statement that covers `invite:member`, `create:role` or `manage:token` (including wildcards such as `*:*` or `*:member`) unless the actor is an owner (`403 owner_required_for_bot`). Helper `coversRestrictedForBots(statements)` lives in `core/permissions/`.
- R22. Cache: key `(tenantId, memberId)`, value = expanded assignments with statements. TTL from `Config` `PERMISSION_CACHE_TTL_SECONDS` (default 60 on Node, 0 on Workers). `invalidate` is called after any role, assignment, member or token change. Token validity (revoked, expired) is never cached.
- R23. Unknown permission key in a route throws at startup (`parsePermissionKey` plus a check against the catalog).

**ActivityLog**
- R24. See P1-CONVENTIONS section 6. `record` with an unknown action throws. Metadata over 2 KB is truncated to ids only (log a warning).

## 5. Database
Conventions: P1-CONVENTIONS section 5. `core_users` and `core_sessions` are global (no `tenant_id`), all other core tables have `tenant_id`. (Issue #6 lists users, sessions, tenants, members, roles, role_permissions, role_assignments, invitations, activity_log. The `core_magic_links` table below is missing there: add it in this module's migration, decision C8.)

`core_users`
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| email | text not null | stored lowercase; unique index on `lower(email)` |
| username | text not null | lowercase; unique; check `^[a-z0-9-]{3,32}$` |
| locale | text not null default `en` | `en` or `ar`; set from `Accept-Language` at creation |
| status | text not null default `active` | `active` or `disabled` |
| created_at, last_sign_in_at | timestamptz | |

`core_sessions`
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | the `sid` claim |
| user_id | uuid fk core_users | index |
| refresh_hash | text not null unique | SHA-256 hex |
| prev_refresh_hash | text null | for reuse detection |
| expires_at, absolute_expires_at | timestamptz | |
| revoked_at, revoked_reason | timestamptz, text null | reasons: `sign_out`, `refresh_reuse`, `disabled` |
| created_at, last_used_at | timestamptz | `last_used_at` updated at most once a minute |
| user_agent | text null | truncated to 200 chars |

`core_magic_links`: id, email (lowercase), token_hash unique, pending_username null, expires_at, consumed_at null, created_at, request_ip_hash (SHA-256 of ip plus a server secret, for the rate limit audit only). Index on `(email, created_at)`.

`core_activity_log`: id, tenant_id not null, actor_member_id null fk, action text (registry event), resource text, resource_id text null, metadata jsonb not null default `{}`, request_id text null, created_at. Index `(tenant_id, created_at desc, id desc)`.

Cleanup: a Jobs handler `auth.sweep` deletes magic links older than 1 day and sessions expired more than 30 days ago (idempotent, daily).

## 6. Contracts and API
Schemas in `packages/contracts/src/auth/`. `operationId` in brackets.

| Method and path | Auth | Body | Success | Errors |
|---|---|---|---|---|
| `POST /auth/magic-link` [requestMagicLink] | none | `{ email, username? }` | 202 `{ ok: true }` | 422 `validation_failed`, 429 |
| `POST /auth/magic-link/verify` [verifyMagicLink] | none | `{ token, username? }` | 200 `{ accessToken, expiresIn, user }` plus `Set-Cookie` | 401 `invalid_magic_link`, 409 `username_taken`, 422 `username_required`, 429 |
| `POST /auth/refresh` [refreshSession] | refresh cookie | none | 200 `{ accessToken, expiresIn }` plus new cookie | 401 `invalid_refresh` |
| `POST /auth/sign-out` [signOut] | session | none | 200 `{ ok: true }`, cookie cleared | 401 |
| `GET /auth/me` [getMe] | session | none | 200 `{ user: { id, email, username, locale } }` | 401 |
| `GET /workspaces/{wid}/me/permissions` [getMyPermissions] | tenant context | none | 200 `MyPermissions` | 401, 404 |

`expiresIn` is seconds. `user` = `{ id, email, username, locale }`. `MyPermissions` = `{ isOwner, memberId, memberKind, statements, scoped }` where `statements` are the tenant-scope statements (the existing `PermissionSnapshot` shape) and `scoped` is `[{ scope: { type, id }, statements }]` for project and chat-group assignments (decision C6). For a token principal `isOwner` is always false. The web helper `hasPermissionAt(snapshot, key, chain)` mirrors `evaluateInHierarchy`.

Cross-origin: `cors` is already `credentials: true` with `CORS_ORIGINS`; the refresh cookie is only sent to `/api/v1/auth`. The refresh and sign-out endpoints check the `Origin` header against `CORS_ORIGINS` when present (CSRF defense for cookie routes). API calls use the `Authorization` header, not cookies.

Env (zod schema through the `Config` port; add to `apps/server/.env.example`): `ACCESS_TOKEN_SECRET` (min 32 chars, required), `ACCESS_TOKEN_TTL_SECONDS` (900), `REFRESH_TOKEN_TTL_DAYS` (30), `SESSION_ABSOLUTE_TTL_DAYS` (90), `MAGIC_LINK_TTL_MINUTES` (15), `MAGIC_LINK_PER_EMAIL_PER_HOUR` (5), `MAGIC_LINK_PER_IP_PER_HOUR` (20), `MAGIC_LINK_VERIFY_PER_IP_PER_15_MIN` (10), `WEB_APP_URL`, `EMAIL_FROM`, `EMAIL_SMTP_URL` (optional; absent means the console sender), `PERMISSION_CACHE_TTL_SECONDS`.

Email template keys (en and ar in the auth locales): `email.magic_link.subject`, `email.magic_link.body` (placeholder `{link}`, `{minutes}`). Email language: the account's `locale`, or the `Accept-Language` of the request for a new account, else `en`.

## 7. Permissions, events and limits
- No new permissions. Registry: nothing to add for sign-in. `activity_log` module already declares `read:activity-log`.
- Events: none required (sign-in and sign-out rows are optional and not part of the lock).
- Limits: none (rate limits are `Config`, not registry limits).

## 8. UI
Screens are issue #14 (web lane) and use the shell. Routes: `/sign-in` (email form, "check your email" state with a resend button disabled for 30 seconds), `/auth/verify` (reads `token`, posts it, shows a username step if the API answers `username_required`), sign-out in the user menu. Copy keys (en and ar): `auth.signIn.title`, `auth.signIn.emailLabel`, `auth.signIn.submit`, `auth.signIn.checkEmail`, `auth.verify.usernameLabel`, `auth.verify.usernameHint`, `auth.verify.invalid`, `auth.errors.rate_limited`, `auth.errors.username_taken`. States: loading, invalid or expired link (offer "send a new link"), rate limited. RTL: email and username inputs are `dir="ltr"` inside an RTL page. The access token is kept in memory only; the refresh cookie restores it on page load via `/auth/refresh`.

## 9. Acceptance criteria
- AC1. Request link, verify, call `/auth/me`, refresh, sign out, call `/auth/me` again returns 401 (R2, R4 to R11).
- AC2. Used, expired, tampered and unknown links all give the same `401 invalid_magic_link` (R5).
- AC3. `202` body and timing class are the same for known and unknown emails (R2).
- AC4. Reusing an old refresh token revokes the session (R10).
- AC5. More than 5 requests per email per hour gives 429 (R3); the per-IP limit gives 429.
- AC6. New email without username: 422 and the link still works with a username; taken username: 409 and the link still works (R6).
- AC7. No secret, link or token in logs, asserted with the logger redaction (R12).
- AC8. Spec 12.4: a role assigned at project scope A grants in A and nothing in sibling project B (two projects, real DB) (R17).
- AC9. Deny beats allow across scopes; a member with no assignment gets 403 inside the tenant (R17).
- AC10. Spec 12.7: a credential from workspace 1 gets 404 on workspace 2 resources, and a non-member gets 404 (R15).
- AC11. Spec 12.3: the escalation guard refuses statements the actor does not hold at that scope (R20).
- AC12. Cache: revoking an assignment takes effect on the next request in the same process; with TTL 0 it always does (R22).
- AC13. A token principal never gets owner access and is capped by the owner member (R18).
- AC14. A route with an unknown permission key throws at startup (R23).
- AC15. Activity rows are written with the actor; an unknown event name is rejected (R24).
- AC16. Bot restriction: assigning `*:*` or `create:role` to a bot as a non-owner gives 403 `owner_required_for_bot` (R21).

## 10. Open decisions
| ID | Decision | Default | Status |
|---|---|---|---|
| A1 | Access TTL 15 min, refresh 30 days sliding, absolute 90 days | as written | open (not in spec) |
| A2 | Rate limit numbers (5 per email, 20 per IP per hour) | as written | open (not in spec) |
| A3 | Production email provider (spec says Resend, issue #7 says SMTP behind the `EmailSender` port) | console in dev, SMTP in prod via env; Resend adapter later | open, blocks production only |
| A4 | `WEB_APP_URL` and cookie domain for production | local dev: web 5173 and API 8787 on `localhost` (same site) | open, blocks deploy only |
| A5 | Permission cache TTL | 60 s on Node, 0 on Workers (in-memory invalidation does not cross Worker isolates) | open |
| A6 | Reserved usernames (`admin`, `api`, ...) | none reserved in P1 | open |
| A7 | `MyPermissions` adds `scoped` to the `PermissionSnapshot` shape | as written | open (low risk) |
