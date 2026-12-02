# Chat messages: module spec

> Stub. Post, read, mention. Read-all vs mention rules by permission.
> Status: not started. The bot that picks this up fills the sections below from the Hub spec before writing code.


| | |
|---|---|
| Version | 0.1 stub · 2026-12-02 |
| Status | proposed |
| Phase | P1.5 (thin chat slice, after P1) |
| Issue | #19, #20, #21, #25 |
| Hub spec | docs/spec/HUB-SPEC.md sections 3.3, 5.4 |
| Registry keys | chat (`packages/contracts/src/product.registry.ts`) |
| Core-shaped | no (tables `hub_*`, server code in `apps/server/src/modules/chat/`) |
| Depends on | modules and ports |

## 0. Reading order
AGENTS.md, then this file sections 1 to 3, then the section for the current phase. Decisions in `docs/decisions/` win over the Hub spec.

## 1. Goals and non-goals
## 2. Domain model and boundaries
What this module owns and must not touch. Other modules are reached only through their exported service or port.
## 3. Lifecycle and status model
States, transitions, who may trigger each.
## 4. Business rules
Numbered R1, R2, ... Tests cite these ids.
## 5. Database
Tables (`core_*` or `hub_*`), columns, constraints, indexes. `tenant_id` on every table from the first migration. Ids, timestamps and soft-delete follow ADR 0001.
## 6. Contracts and API
Schemas in `packages/contracts/src/<module>/`. Endpoints under `/api/v1`, request and response, error codes (snake_case), permission per endpoint, limit checks, idempotency. Order in services: permission, limits, business rules.
## 7. Permissions, events and limits
Resources and actions added to the registry, default grants for system roles, activity events (never renamed once shipped), limit keys.
## 8. UI
Screens, forms, copy keys (en and ar), empty and error states, RTL notes. Write "none" for server-only modules.
## 9. Acceptance criteria
Numbered AC1, AC2, ... Each one maps to a test in TEST-PLAN.md.
## 10. Open decisions
Decision, recommended default, status (open / confirmed by Khaled with date). Do not block on an open one unless it says so.

## WebSocket requirement (hard, owner decision D8)
Implemented behind the `RealtimeHub` port (D9, `docs/architecture/PORTS.md`): the same behaviour on Durable Objects (hibernation-safe) and on Node `ws`. Both adapters must pass the shared contract suite.
Chat is real time over WebSockets. Required: an authenticated WebSocket endpoint on the Node server (same session or scoped `brm_` token auth as REST; the token's scopes decide which rooms and which events it receives, `read_all` vs `read_mentioned`); server push of new messages, mentions, decisions and summary updates; a tenant and room check on connect and on every event (no cross-tenant events); reconnect with a "since message id" catch-up through REST or the socket so nothing is lost; heartbeat and clean close on token revoke or expiry. REST endpoints remain for history and simple writes. Polling alone does not meet the requirement. Contracts define the socket message shapes in `packages/contracts` like any other schema. Acceptance criteria and tests for connect, auth failure, scope filtering, tenant isolation and reconnect catch-up belong in this module's SPEC and TEST-PLAN.
