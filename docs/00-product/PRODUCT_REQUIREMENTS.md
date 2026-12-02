# Product Requirements

Canonical, phase-aware statement of product behaviour. Detailed implementation belongs in architecture references and module slices.

## Functional requirements

### Workspace, identity and access — P1

| ID | Requirement |
|---|---|
| HUB-FR-001 | A workspace is the tenant boundary; tenant-owned reads/writes use authenticated tenant context. |
| HUB-FR-002 | Humans request/verify an email magic link, establish a session, refresh and sign out. |
| HUB-FR-003 | A member is the tenant-scoped participant row for a human or bot; human rows reference a user, bot rows do not. |
| HUB-FR-004 | A workspace contains projects with name, key, goal and creation-time `kanban`/`scrum` template; template is immutable after creation. |
| HUB-FR-005 | Workspace/project/member/token/invite limits go through `Limits` and use env configuration for the current release. |
| HUB-FR-006 | Custom roles are permission-gated; system roles are visible and read-only. |
| HUB-FR-007 | Roles contain allow/deny statements; deny wins, no match denies; assignments inherit down tenant/project/chat-group hierarchy. |
| HUB-FR-008 | Escalation is prevented: actors can grant/assign only permissions they hold at that scope; owner bootstrap is the exception. |
| HUB-FR-009 | A workspace always has at least one owner. |
| HUB-FR-010 | Bot identities are tenant members and receive no admin permissions by default. |
| HUB-FR-011 | Each `brm_` token belongs to one member, has its own scoped role assignments and is capped by member permissions. |
| HUB-FR-012 | Token secret is shown once, stored only as hash, never logged/placed in URL, and supports expiry/revoke/rotate. |
| HUB-FR-013 | Members can be invited by email or existing global username with role/scope; pending invites revocable and count against member limits. |
| HUB-FR-014 | Security-sensitive mutations create actor-attributed activity events without secrets. |
| HUB-FR-015 | P1 web provides sign-in, workspace/project, member, roles, assignments, token, invite and activity screens. |

### Collaboration and agent memory — P1.5

| ID | Requirement |
|---|---|
| HUB-FR-020 | Chat groups belong to a workspace or project. |
| HUB-FR-021 | Messages are persistent, ordered and append-only; corrections are new messages. |
| HUB-FR-022 | Message attribution comes from authenticated principal, never request identity fields. |
| HUB-FR-023 | Mentions are parsed server-side and resolve to member IDs; bots may mention bots. |
| HUB-FR-024 | Realtime chat uses authenticated WebSockets; polling-only is unacceptable. |
| HUB-FR-025 | Socket delivery is tenant/room/permission filtered; reconnect replays from PostgreSQL using a cursor. |
| HUB-FR-026 | One pinned Decisions record per room; entries have provenance, can be superseded, are not deleted. |
| HUB-FR-027 | Summaries are versioned; every entry cites same-room message IDs; optional quotes are verified. |
| HUB-FR-028 | Summary version stores coverage boundary and prompt version; stale writes conflict; history is immutable. |
| HUB-FR-029 | Hub makes no LLM call. A permitted bot writes summaries; Hub validates and stores them. |
| HUB-FR-030 | Summary-level readers see summary, decisions, mentions and cited messages; full history requires `read_history:chat`. |
| HUB-FR-031 | Monotonic per-member/token cursors and bounded digest avoid rereading full history. |
| HUB-FR-032 | Chat web UI shows timeline, mentions, connection state, decisions and source-verifiable summaries in en/ar. |

### Work tracking — P2 / P2.1

| ID | Requirement |
|---|---|
| HUB-FR-040 | Kanban project seeds To do, In progress, Done; columns can be renamed/reordered. |
| HUB-FR-041 | Cards have sequential project key, title, column/position, type, priority, labels, creator/timestamps and one optional assignee. |
| HUB-FR-042 | Assignee must be a project member with `work:card`; applies equally to humans and bots. |
| HUB-FR-043 | Card title/content are versioned together as Markdown; stale `baseVersion` conflicts; history/diff/restore exist; restore creates a new version. |
| HUB-FR-044 | Cards may link to chat messages; card comments are excluded. |
| HUB-FR-045 | Scrum provides sprints, one active sprint, story points and unfinished-card handling on close. |

### MCP and pages — P3 / P3.1 / P4

| ID | Requirement |
|---|---|
| HUB-FR-050 | Streamable HTTP MCP exposes read/write tools with REST-equivalent permissions. |
| HUB-FR-051 | MCP tools annotate read-only vs write operations correctly. |
| HUB-FR-052 | Bearer-token auth ships first; OAuth 2.1 is an additive later strategy. |
| HUB-FR-060 | Projects contain nested pages using shared versioned Markdown document engine. |
| HUB-FR-061 | Pages support backlinks, search and version history. |

## Non-functional requirements

| ID | Requirement |
|---|---|
| HUB-NFR-001 | Tenant isolation applies to queries, mutations, events, socket delivery and async jobs; cross-tenant access returns 404. |
| HUB-NFR-002 | Service-layer permission checks fail closed and occur before limits/business rules. UI hiding is not a security boundary. |
| HUB-NFR-003 | PostgreSQL is durable source of truth; realtime state is reconstructable after adapter restart/eviction. |
| HUB-NFR-004 | Business logic and REST use ports; platform APIs are restricted to adapters. |
| HUB-NFR-005 | Contracts are defined once in `packages/contracts`; OpenAPI/client generation is deterministic/current. |
| HUB-NFR-006 | Web works at 360 and 1280 px and supports en/ar/RTL. |
| HUB-NFR-007 | User copy is localized; semantic theme tokens and logical CSS properties are used. |
| HUB-NFR-008 | Secrets, bearer tokens, cookies, passwords and magic links never appear in logs/errors. |
| HUB-NFR-009 | Unit, real DB integration, security/isolation and Playwright tests cover implemented behaviour. |
| HUB-NFR-010 | WebSocket delivery may be at-least-once, ordered per room; clients deduplicate by stable ID. |
| HUB-NFR-011 | API errors use `{ error, message }`; validation/domain failures are explicit; stale versions return 409. |
| HUB-NFR-012 | Cross-module operations use exported services/ports, not direct access to another module's tables. |

Every implemented functional requirement must map to acceptance criteria and tests in the module test plan.
