# Domain Model and Ownership Boundaries

## Hierarchy

```text
Tenant (UI/API term: Workspace)
├── Members (human or bot)
├── Roles and role assignments
├── Tokens (each attached to one member)
├── Invitations
├── Projects
│   ├── Board / columns
│   ├── Cards ── Versioned document
│   ├── Sprints (scrum only)
│   ├── Chat groups ── Messages / Decisions / Summaries / Cursors
│   └── Pages (P4)
└── Workspace-level chat groups
```

A chat group may belong to a project or directly to a workspace (`project_id = null`).

## Aggregates

| Aggregate | Owns | Notes |
|---|---|---|
| Tenant/workspace | Name, members, owner and limits | Isolation boundary. |
| Member/identity | `human`/`bot`, user ref when human, display name, status, owner flag | One row per tenant participant per issue #6 decision. |
| Role | System or tenant custom permission set | System roles read-only; custom roles always available, no plan gate. |
| Role assignment | Member or token + role + scope | Exactly one target; scope target belongs to same tenant. |
| Token | Member, hash, expiry/revoke/last-use metadata | Plaintext secret never persisted. |
| Invitation | Email/username, role/scope, expiry and status | Accept applies scoped assignment. |
| Project | Name, key, template, goal, archive time | Template fixed at creation. |
| Board column | Name, category, position, optional WIP | Category stable through rename. |
| Card | Key, column, position, type, priority, labels, assignee, document | One assignee in current scope. |
| Document/version | Immutable title + Markdown content history | Shared by cards and later pages. |
| Room/chat group | Tenant, optional project, name/slug, archive and summary config | API names use room, UI calls it chat group. |
| Message | Room, author member, text, mentions, reply ref, timestamp | Append-only; author from auth context. |
| Decision | Room, title/body, provenance, creator, superseded link | Append/supersede; never delete. |
| Summary | Version/base, coverage message, prompt version, entries/sources | Immutable versions; every entry cites source messages. |
| Cursor | Member or token, room, last consumed message | Monotonic; final key shape must match schema. |
| Page | Project, parent, document, order, backlinks | P4. |

## Identity/member invariant

The original product spec drew separate Identity and Member concepts. The 2 December owner decision in issue #6 makes them one row per human or bot per tenant in `core_tenant_members`. API/docs may use “identity” to mean this member principal. Do not add a separate identity table unless a new ADR approves it. A human account (`core_users`) can have tenant member rows; a bot has no human user account and authenticates with scoped tokens.

## Ownership boundaries

- **Core-shaped:** user/session primitives, tenant membership, roles/assignments, invitation engine, activity log, common ports and neutral shell.
- **Hub product modules:** project workflow, boards/cards/scrum, chat/messages, decisions/summaries/cursors, MCP and pages.
- Shared core is extracted after P1 only when both products prove the boundary. Do not generalize product modules early.

## Invariants

1. Every tenant-owned record is scoped to one tenant.
2. A role assignment targets member XOR token, never both.
3. Scope references belong to the same tenant.
4. Last workspace owner cannot be removed.
5. Token effective permissions cannot exceed the owner's current effective permissions.
6. Card assignee must hold `work:card` in the project.
7. Message/activity attribution comes from authenticated principal.
8. Messages, decisions and version rows are append-only where specified.
9. Summary sources belong to same room and are no later than coverage boundary.
10. PostgreSQL is authoritative; realtime and cache state is rebuildable.

Exact physical schema and cursor ownership must be reconciled with code/accepted ADRs during implementation. This is domain semantics, not a replacement for migration review.
