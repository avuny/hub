# Implementation Slices and Epics

This converts the approved roadmap into bounded packages. P1/P1.5 slices map to known GitHub issues. Later slices are planning placeholders, not authorization to implement.

## Slice contract

Every slice must state outcome, issue/owner, prerequisites, included/excluded scope, affected boundaries, business rules, acceptance, tests, docs and handoff evidence. Normally one bot owns one issue and one PR.

## Foundation

| Slice | Outcome | Tracking |
|---|---|---|
| FND-01 | Monorepo scaffold, CI, root guide and agent rules | Scaffold PR #3; verify current status |

## P1 — Foundation and access

| Slice | Outcome | Prerequisites | Issue |
|---|---|---|---|
| P1-ARCH-01 | Ports, dual entrypoints, Node adapter and Workers skeleton | FND-01 | #17 |
| P1-ARCH-02 | Evidence spike for DO hibernation/auth/Neon transaction/CPU | #17; Cloudflare Free + Neon provided by owner | #18 |
| P1-DATA-01 | Tenant-aware data model, migrations and role seed | FND-01; coordinate #17 | #6 |
| P1-AUTH-01 | Human magic-link sign-in, sessions, refresh/revoke | #6, #17 | #7 |
| P1-SEC-01 | Authenticate, hierarchical permission checker, escalation and activity port | #6, #7 | #8 |
| P1-WORK-01 | Workspace/project CRUD, env limits, activity API | #8 | #9 |
| P1-ACCESS-01 | Roles, assignments, permission catalogue and human/bot API | #8; can parallel #9 | #10 |
| P1-TOKEN-01 | `brm_` token lifecycle/auth | #8, #10 | #11 |
| P1-INVITE-01 | Email/global-username invites | #7, #8, #10 | #12 |
| P1-WEB-01 | UI kit/theme/client/shell/locales/RTL/Playwright | FND-01 | #13 |
| P1-WEB-02 | Sign-in, workspace switcher, projects | #13, #7/#9 APIs | #14 |
| P1-WEB-03 | Members/roles/assignments/tokens/invites/activity UI | #13, #9–#12 APIs | #15 |

### Important P1 constraints

- #6 owner decision merges Identity and Member into one tenant-member row; ADR 0006 is a slice deliverable.
- #7 is magic-link only; no password/GitHub OAuth sign-in in P1.
- #8 must test sibling-project isolation before other modules rely on it.
- #11 token permissions are capped by the owning member's current permissions.
- #12 usernames are globally unique, lowercase, 3–32 chars `[a-z0-9-]`; unauthorized invite requests cannot reveal username existence.
- #17 requires Node adapter and Workers skeleton; final host is open until #18 and Khaled's ADR 0007 update.

## P1.5 — Thin chat with summaries

| Slice | Outcome | Prerequisites | Issue |
|---|---|---|---|
| P15-DATA-01 | Rooms/messages/decisions/summaries/sources/cursors schema + registry | P1 gate | #19 |
| P15-CHAT-01 | Group lifecycle, messages, mentions, read scopes, REST | #19, #8, #11 | #20 |
| P15-RT-01 | RealtimeHub WebSocket + host adapters/reconnect/revocation | #17, #20; #18 findings for Workers | #21 |
| P15-DEC-01 | Append-only decisions with provenance/superseding | #20 | #22 |
| P15-SUM-01 | Versioned source-backed summaries, prompt/proposals/pending/verify | #20, #22 | #23 |
| P15-DIG-01 | Monotonic cursors and scoped bounded digest | #20, #22, #23 | #24 |
| P15-WEB-01 | Chat UI with reconnect, decisions and summary sources | #13/#14 + backend endpoints | #25 |

### P1.5 hard constraints

- Summaries are included; the old no-summary suggestion was superseded by owner Q1.
- Hub adds no LLM client, key or inference call. A bot with `write:summary` writes.
- Decisions are authoritative; summary `decision` entries link to pinned Decisions.
- Each summary entry cites same-room source messages at/before its coverage marker; provided quotes must exactly match source text.
- WebSockets are mandatory; REST remains for history/writes/catch-up; PostgreSQL is source of truth.
- Distinguish summary/mention access from `read_history:chat` full-history access.
- Workspace-level chat-group limit is open. Issue #19 proposes default 10 and asks for owner confirmation.

## P2 — Kanban and cards (issue IDs TBD)

| Slice ID | Scope | Dependencies | Ready condition |
|---|---|---|---|
| P2-BOARD-01 | Kanban columns, seed, rename/reorder/category/WIP | P1 + P1.5 gates | Owner approves issue + module spec |
| P2-CARD-01 | Cards CRUD/move, sequential keys, labels/priority/type | P2-BOARD-01 | Same |
| P2-ASSIGN-01 | `work:card` eligibility for human/bot assignee | P2-CARD-01 | Same |
| P2-DOC-01 | Shared Document/version model, Markdown, conflict/history/diff/restore | P2-CARD-01 | Same |
| P2-WEB-01 | Board/drag-drop/card UI | API slices | Same |

One assignee. Card discussion happens in chat. Restore creates a new version; history immutable. Do not add custom fields, multiple assignees, automations or epics.

## P2.1 — Scrum (issue IDs TBD)

`P21-SCRUM-01`: sprint lifecycle (planned/active/closed), one active sprint, dates and unfinished-card close behaviour. `P21-POINTS-01`: story points and sprint views. Requires P2 and owner-approved detailed issue. Scrum seed columns: Backlog, To do, In progress, In review, Done.

## P3 — MCP (issue IDs TBD)

`P3-MCP-01`: Streamable HTTP endpoint and read tools. `P3-MCP-02`: write tools with permission parity and write annotations. `P3-MCP-03`: connector guide and current compatibility verification. Start with scoped `brm_` tokens; use minimum scopes. Do not promise unattended listening for hosted chat clients.

## P3.1 — MCP OAuth

OAuth 2.1 resource/auth-server metadata, client registration (DCR or CIMD), redirect allowlist and explicit identity/scope grant. Additive behind the same auth/permission engine. Requires owner-approved issue and security test plan.

## P4 — Pages (issue IDs TBD)

`P4-PAGE-01`: nested pages over shared document engine. `P4-LINK-01`: page/card backlinks. `P4-SEARCH-01`: tenant-scoped PostgreSQL full-text search. `P4-EDITOR-01`: full editor and shared card editor upgrade. Requires P2 document engine.

## Completion rule

A slice is done only when acceptance passes, tests are green, module status/registry/locales/docs are updated and PR is merged. Code written is not the same as slice done.
