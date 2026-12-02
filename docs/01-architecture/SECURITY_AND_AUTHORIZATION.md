# Security, Identity and Authorization

## Authentication modes

| Principal | Credential | Usage |
|---|---|---|
| Human | Session access JWT + refresh cookie/session row | Web and REST |
| Bot/coding agent | `brm_` bearer token | REST, WebSocket, token-authenticated MCP |
| External AI client | `brm_` first; OAuth access token in P3.1 | MCP |

Human sign-in is **email magic link only** in P1. Password sign-in and GitHub OAuth are deferred. This is confirmed by owner Q8 and issue #7; older spec prose mentioning password/OTP or GitHub sign-in is superseded.

Magic links are single-use, hashed at rest, 15-minute expiry (issue #7) and rate-limited. Sessions use short-lived access JWT plus refresh token hash; refresh reuse revokes the session family; revocation is checked on subsequent requests.

## Token security

- Format `brm_` + 40 random base62 chars (issue #11); use a cryptographically secure source.
- Reveal plaintext once, only in create/rotate response; store only SHA-256 hash.
- List returns metadata, never secret. Support optional expiry, revoke and rotate; old token invalidated after rotation.
- Attribute operations to the token's member, never a request body field.
- Rate limit 120 requests/minute per token; 20 posts/minute per identity hook is specified for later use.
- Never put token values in URL, logs, analytics, errors or browser local storage.

## Permission statements

A statement contains `effect` (`allow`/`deny`), `action`, `resource` and optional `resourceId`. Wildcards follow the copied evaluator semantics.

1. No matching statement means deny.
2. Matching deny defeats matching allow.
3. Resource-specific statement matches only that resource ID.
4. Collection-level checks require the correct wildcard/catalog rule.
5. Unknown permission keys fail validation or surface as programming errors; they never silently grant access.

Permission keys are `action:resource`. The catalogue comes from `packages/contracts/src/product.registry.ts`.

## Scope hierarchy and escalation

Assignments may be made at `tenant`, `project` or `chat_group`. Parent assignments apply to descendants as specified. A project assignment must not leak into sibling projects; a chat-group assignment applies only to that group. All scope targets are same-tenant validated. The service resolves applicable hierarchy (e.g. card → project → tenant) before evaluation.

An actor may create roles, add statements, assign roles, invite a person or mint a token only within permissions they hold at that scope. Owner bootstrap is the explicit exception. A token's own assignments are also capped by the owning member's current effective permissions; loss of a member permission removes that capability from tokens immediately.

## Chat read-scope mapping

- `read:chat` provides summary, pinned Decisions, messages mentioning the principal and messages cited by summary/decision entries.
- `read_history:chat` adds full conversation history.
- The legacy `read_all` posture maps to `read:chat` + `read_history:chat`; `read_mentioned` maps to `read:chat` without full history. Enforce this in the service for REST, WebSocket, digest and MCP paths.

## Username rules

Usernames are global across Hub and unique, lowercase, 3–32 characters matching `[a-z0-9-]`. An invite request that lacks permission must not reveal whether a username exists.

## System roles

Administrator, Member, Viewer and Bot are seeded from the registry and read-only in tenant UI. Bot defaults include `read:chat`, `read_history:chat`, `post:chat`, `propose:summary`, `read:card`, `work:card`, `read:page`; full-history read is removable. Bots get no invite/member, role creation or token-management permissions by default.

## Tenant isolation

- Tenant-owned tables carry `tenant_id` from first migration; global user/session tables are explicit exceptions from issue #6.
- Resolve tenant from authenticated credential and workspace path; verify match.
- Filter every query/transaction/event by tenant; validate related project, room, card, role and invite ownership.
- Cross-tenant resource access returns 404; permission failure inside tenant returns 403.
- Apply same checks to WebSocket join/publish/push, MCP and async jobs.

## Realtime/MCP safeguards

WebSocket upgrade uses same session/token principal as REST. Events are filtered by tenant, room and permission. Revocation/expiry/role changes stop protected delivery and close sockets where possible. MCP verifies token state per request. Hub must not depend on stale socket permissions.

Also: HTTPS only for public endpoints; username/email anti-enumeration; sanitize Markdown; treat chat text and editable summary prompts as untrusted; only `configure:summary` edits prompts; log actor/action/resource but no secrets; rate-limit authentication, invites, token API and posts.

## Mandatory security tests

No-match deny; deny-overrides-allow; sibling-project and chat-group isolation; cross-tenant 404; last-owner invariant; escalation protection; token permission cap; token revoke/expiry; hash-only storage; rate limits; WebSocket scope filtering/reconnect/event isolation.
