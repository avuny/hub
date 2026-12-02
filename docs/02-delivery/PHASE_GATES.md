# Phase Exit Gates

The owner declares phase completion; agents prepare evidence and do not self-promote phases.

## Foundation

- [ ] Repo, packages, scripts and CI work from clean checkout.
- [ ] AGENTS/.agents/docs links resolve.
- [ ] Typecheck, lint, unit and core-boundary checks pass.

## P1 — Foundation and access

- [ ] Tenant/member/role/assignment/token/invite schema migrates from empty DB.
- [ ] Magic-link journey works; invalid/reused/expired links fail safely; refresh reuse/revocation tested.
- [ ] Unified auth handles human sessions and scoped bot tokens.
- [ ] RBAC scope inheritance, deny precedence and escalation pass real-DB isolation tests.
- [ ] Tokens are hash-only, one-time revealed, expirable, rotatable and revocable.
- [ ] Workspace/project limits are configurable and return agreed errors.
- [ ] Activity carries actor attribution and no secrets.
- [ ] Email/username invites accept/decline/revoke and prevent enumeration.
- [ ] P1 web screens pass en/ar, RTL, 360/1280 px and Playwright journeys.
- [ ] Registry, locale parity, generated OpenAPI/client and module docs current.

## P1.5 — Chat with summaries

- [ ] Workspace/project rooms with tenant/scope enforcement.
- [ ] Messages append-only, ordered, attributed and persisted.
- [ ] Mentions and read-history scopes correct.
- [ ] WebSockets realtime on selected host; reconnect has no loss and client deduplicates.
- [ ] Revoked tokens/changed permissions stop protected delivery.
- [ ] Decisions append-only, sourced and supersedable, not deletable.
- [ ] Summary versions immutable; valid sources/quotes; stale writes conflict.
- [ ] No LLM integration/key for summary generation in Hub.
- [ ] Cursors/digest monotonic, bounded and scope-respecting.
- [ ] Chat UI en/ar and displays connection state/source evidence.

## P2 — Kanban/cards

- [ ] Kanban columns seed and can be configured with permission.
- [ ] Card keys sequential per project; movement durable and attributed.
- [ ] Human/bot assignee eligibility enforced in service.
- [ ] Markdown title/content versioning, stale conflict, diff and restore verified.
- [ ] Responsive, keyboard-usable UI and screenshots.

## P2.1 — Scrum

- [ ] Sprint lifecycle and one-active-sprint enforced.
- [ ] Story points/sprint associations validated.
- [ ] Unfinished-card close behaviour deterministic and tested.

## P3/P3.1 — MCP

- [ ] MCP tools use shared contracts and REST-equivalent permission checks.
- [ ] Read/write annotations correct.
- [ ] Token identity/scope/revocation tested.
- [ ] OAuth metadata, grant-to-identity/scope and redirects reviewed.

## P4 — Pages

- [ ] Page hierarchy/order/archive and tenant access tested.
- [ ] Shared versioning/restore/conflict works.
- [ ] Backlinks/search tenant-scoped.
- [ ] Editor sanitized, accessible and en/ar/RTL.

Each checked item needs a test/PR link or command + observed result. Do not tick on belief.
