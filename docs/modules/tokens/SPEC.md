# Tokens: module spec

> Scoped `brm_` tokens for bots and AI chats, and the token authentication strategy. Built fresh (books has no API tokens).

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | planned |
| Phase | P1 |
| Issue | #11 |
| Hub spec | docs/spec/HUB-SPEC.md sections 4.1 (Token), 4.3, 11, 12 item 5, 14 item 4 |
| Registry keys | `create:token`, `manage:token`; events `token.created`, `token.revoked`, `token.rotated` |
| Core-shaped | no for the code and table (`apps/server/src/modules/tokens/`, `hub_tokens`); the strategy interface it implements is core (`core/auth`). Core plan decision 5 promotes tokens to core later. |
| Depends on | auth (middleware, strategy interface, permission service), members-identities, roles, role-assignments, limits port, `RateLimiter` port |

## 0. Reading order
`AGENTS.md`, [P1-CONVENTIONS.md](../P1-CONVENTIONS.md), the auth SPEC (R14 to R22), this file sections 1 to 6. Tokens are credentials: read spec section 14 item 4.

## 1. Goals and non-goals
Goals: mint a token for a bot or for yourself with its own role assignments, show the secret once, store only a hash, list metadata, revoke, rotate, authenticate API calls with it, cap it by its owner, rate limit it.
Non-goals: OAuth for MCP (P3.1), token scopes outside roles, IP allow lists, usage analytics, token for another human.

## 2. Domain model and boundaries
A token belongs to exactly one member (`member_id`, human or bot), carries its own role assignments (`core_role_assignments.token_id`) and has an expiry. Owns `hub_tokens`, the secret generator, the strategy and the endpoints. Calls `roleAssignments.assignToToken` and `deleteAllForToken`. The members module calls `tokens.revokeAllForMember` on removal.

## 3. Lifecycle and status model
`active` to `revoked` (`revoked_at`), or `expired` (`expires_at` in the past, derived). Rotate keeps the same row and id, replaces the hash, and is only allowed on an active token. Revoked and expired tokens never become active again.

## 4. Business rules
- R1. Format: `brm_` plus 40 random base62 characters (`[0-9A-Za-z]`) from `crypto.getRandomValues` with rejection sampling (accept bytes below 248) so there is no modulo bias. Validate with `^brm_[0-9A-Za-z]{40}$` before any lookup.
- R2. Storage: SHA-256 hex of the full string in `hash` (unique). The secret is returned once in the create and rotate response with `Cache-Control: no-store`. It is never logged, never in activity metadata, never listed. The list shows `name`, not any part of the secret.
- R3. Mint needs `create:token` at tenant scope. Target member: the caller's own member (default) or an **active bot** of the workspace. Minting for another human is `422 cannot_mint_for_human` (decision T1).
- R4. Assignments: the body has either `assignments: [{ roleId, scopeType, scopeId }]` (at least one) or `inheritMemberRoles: true` (copy the target member's current assignments into the token at mint time). Not both, not neither (`422`). A token with zero assignments is not allowed.
- R5. Escalation guard: every allow statement of every assigned role must be held by the **minting actor** at that scope (auth R20). A token can never exceed its creator at creation time. This applies to a token principal minting a token too (it is checked against the token principal's effective permissions, auth R18).
- R6. Bot restriction: if the owner is a bot and the assigned roles cover `invite:member`, `create:role` or `manage:token`, only an owner may mint (`403 owner_required_for_bot`).
- R7. Effective permission of a token = its own assignments AND the owner member's current permissions (auth R18). So a member losing a permission, or being removed, takes it away from their tokens immediately. A token has no implicit owner access.
- R8. Limit: `tokens_per_identity` against the member's active (not revoked, not expired) tokens (`409 limit_reached`).
- R9. Expiry: optional `expiresAt` must be in the future (`422 invalid_expiry`). No maximum in P1 (decision T2).
- R10. List: caller sees tokens of their own member without `manage:token`; with `manage:token` they see all tokens of the workspace (optionally filtered by `memberId`). Never a secret or hash.
- R11. Revoke `DELETE /tokens/{id}`: allowed for the token's own member without extra permission (decision T3), or for any caller with `manage:token`. Sets `revoked_at`, deletes the token's assignments, idempotent (a second call returns 200). A revoked token returns `401` on its next request (no cache on token validity).
- R12. Rotate `POST /tokens/{id}/rotate`: same permission rule as revoke. Generates a new secret, replaces `hash` (the old secret stops working at once), keeps assignments, name and expiry. On a revoked or expired token: `409 token_not_active`.
- R13. Strategy: header `Authorization: Bearer brm_...`. Steps: format check, hash lookup, token not revoked, not expired, member active, tenant resolved from the token (`{wid}` in the path must equal `token.tenant_id`, else `404 workspace_not_found`). Failures are all `401 unauthenticated` with one message. Attribution comes from the token's member, never from a request field.
- R14. `last_used_at` is updated at most once per minute per token (conditional update) to avoid a write on every request.
- R15. Rate limit: 120 requests per minute per token through the `RateLimiter` port (key `token:{id}`), `429 rate_limited` with `Retry-After`. A separate 20 posts per minute per identity limit is spec section 11 and belongs to chat (P1.5), not here.
- R16. Token principals cannot call user-level routes (`POST /workspaces`, `/auth/*`, `/me/invites*`): `403 session_required`.
- R17. Activity: `token.created` `{ tokenId, memberId, name, expiresAt }`, `token.revoked` `{ tokenId }`, `token.rotated` `{ tokenId }`. No hash, no secret.
- R18. Removing a member revokes all their tokens (members R6). Archiving a project does not affect tokens.

## 5. Database
`hub_tokens` (`packages/db/src/schema/hub/tokens.ts`)
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| tenant_id | uuid not null | index |
| member_id | uuid not null fk core_tenant_members | index |
| name | text not null | 1 to 60 chars |
| hash | text not null unique | SHA-256 hex |
| expires_at | timestamptz null | |
| revoked_at | timestamptz null | |
| last_used_at | timestamptz null | |
| created_by_member_id | uuid not null | |
| created_at | timestamptz | |
Assignments are in `core_role_assignments` (`token_id`). No new columns beyond issue #6's list are needed: "inherit" is a copy at mint time, rotation reuses the row (decision T4).

## 6. Contracts and API
Schemas in `packages/contracts/src/hub/tokens/`: `TokenSchema { id, name, memberId, memberName, expiresAt, revokedAt, lastUsedAt, createdAt, createdByMemberId, assignments: [{ id, role: { id, key, name }, scopeType, scopeId }] }`, `CreateTokenBodySchema { name, memberId?, expiresAt?, assignments? , inheritMemberRoles? }`, `TokenWithSecretSchema { token: Token, secret }`. Errors: `token_not_found` 404, `token_not_active` 409, `cannot_mint_for_human` 422, `invalid_expiry` 422, `limit_reached` 409, `escalation_denied` 403, `owner_required_for_bot` 403.

| Method and path | Permission | Success | Errors |
|---|---|---|---|
| `GET /workspaces/{wid}/tokens` [listTokens] | own: any member; all: `manage:token` | 200 `{ items: Token[] }` | 401, 404 |
| `POST /workspaces/{wid}/tokens` [createToken] | `create:token` + guard | 201 `TokenWithSecret` | 401, 403, 404, 409, 422 |
| `DELETE /workspaces/{wid}/tokens/{id}` [revokeToken] | own token or `manage:token` | 200 `{ ok: true }` | 401, 403, 404 |
| `POST /workspaces/{wid}/tokens/{id}/rotate` [rotateToken] | own token or `manage:token` | 200 `TokenWithSecret` | 401, 403, 404, 409 |

Another member's token without `manage:token` is `404 token_not_found` (not 403). Another workspace's token id is `404`.

Logger redaction must include `authorization`, `secret`, `hash`.

## 7. Permissions, events and limits
Permissions `create:token`, `manage:token` exist; Administrator and owner only by default. Events exist. Limit `tokens_per_identity` (10). Register the strategy in `deps.ts` (`strategies: [sessionStrategy, tokenStrategy]`). Remove the stub from auth.

## 8. UI
Issue #15. Tokens page: table (name, owner member, scopes summary chips, expiry, last used, status), "New token" dialog (name, owner: me or a bot, expiry optional with presets 30 days, 90 days, none, roles with scope, or "use this bot's roles"), then a **secret dialog**: shown once, copy button, warning "You will not see this again", the dialog cannot be dismissed by clicking outside, secret kept only in component state (never local storage, never logged, cleared on close). Revoke and rotate with confirm; rotate shows the secret dialog again. Copy keys: `token.list.title`, `token.create.title`, `token.secret.warning`, `token.secret.copy`, `token.revoke.confirm`, `token.rotate.confirm`, `token.status.active`, `token.status.revoked`, `token.status.expired`, `token.errors.escalation_denied`, `token.errors.limit_reached`. States: empty, loading, error. The `curl` hint in the dialog shows `Authorization: Bearer <token>` with the secret masked.

## 9. Acceptance criteria
- AC1. Spec 12.5: mint with own assignments; the secret is returned once; a DB read of `hub_tokens` shows only the SHA-256 and the secret is not present anywhere in the row, the list response or the logs (R1, R2).
- AC2. Authenticate with the token: attribution is the token's member; a malformed or unknown token is 401; the same message for revoked, expired and unknown (R13).
- AC3. Revoke gives 401 on the next request; the token's assignments are gone (R11).
- AC4. Owner member loses a permission, or is removed: the token loses it on the next request (R7, spec 12.5).
- AC5. A token never gets owner access even if its member is the owner (R7).
- AC6. A token (or member) cannot mint a stronger token: escalation gives 403 (R5).
- AC7. Bot owner with `manage:token` or `create:role` in the roles: only an owner can mint, others get 403 `owner_required_for_bot` (R6).
- AC8. Token from workspace 1 on a workspace 2 path gives 404 (R13, spec 12.7).
- AC9. Expired token gives 401; `expiresAt` in the past on create gives 422 (R9, R13).
- AC10. Rotate: the old secret gives 401 immediately, the new one works, assignments unchanged; rotate on a revoked token gives 409 (R12).
- AC11. Rate limit: the 121st request in a minute gives 429 with `Retry-After` (R15).
- AC12. `tokens_per_identity` limit gives 409 `limit_reached` and revoked tokens do not count (R8).
- AC13. Listing: a member sees only their own tokens without `manage:token`; with it, all; another member's token id gives 404 (R10, R11).
- AC14. `last_used_at` is set on use and not rewritten more than once a minute (R14).
- AC15. Token principal calling `POST /workspaces` gets 403 `session_required` (R16).
- AC16. Minting for another human gives 422 `cannot_mint_for_human`; `inheritMemberRoles` copies the bot's current assignments (R3, R4).
- AC17. Activity rows without secret or hash (R17, spec 12.8).

## 10. Open decisions
| ID | Decision | Default | Status |
|---|---|---|---|
| T1 | A token can be minted only for oneself or a bot of the workspace | as written | open (owner) |
| T2 | No maximum token lifetime in P1 | as written | open |
| T3 | Members can revoke and rotate their own tokens without `manage:token` (spec says `manage:token` covers "others'" tokens) | as written | open |
| T4 | Rotate reuses the row and id; "inherit" copies assignments at mint time | as written | open (avoids schema additions to issue #6) |
| T5 | Tokens may mint tokens or roles if they hold the permission (spec section 11 says admin actions need a session; the bot-restriction bullet and issue #11 imply tokens can) | permission-based, bots lack it by default | open (owner) |
