# Product Roadmap and Phase Plan

**Authority:** owner decisions of 2 December 2026, especially D1/Q1 and updated issue ordering. This supersedes stale phase labels in the v2.0 spec.

| Phase | Outcome | Scope | Exit |
|---|---|---|---|
| Foundation | Buildable monorepo and agent conventions | pnpm/Turbo, Hono, React/Vite, packages, CI, AGENTS/.agents | Clean checks and accurate root guide |
| P1 — Foundation/access | Secure workspace/project foundation | Tenant/member model, auth, RBAC, roles, assignments, tokens, invites, limits, activity, P1 web | P1 gate passes |
| P1.5 — Chat with summaries | Team/bots coordinate and catch up in realtime | Groups, messages, mentions, WebSocket, decisions, summaries, cursors/digest, chat UI | Isolation/realtime/provenance gate passes |
| P2 — Kanban/cards | Track actionable work | Board/columns/cards, assignment, card document versioning and basic editor | Board/card gate passes |
| P2.1 — Scrum | Sprint workflow | Sprints, points, one active sprint, unfinished-card handling | Scrum gate passes |
| P3 — MCP | Permissioned AI tool access | Streamable HTTP, bearer token, tools, connector guide | MCP/REST permission parity verified |
| P3.1 — OAuth | OAuth-capable AI client access | OAuth 2.1 metadata, grant-to-identity/scope | Security/interoperability verified |
| P4 — Pages | Project knowledge pages | Nested pages, shared Markdown versioning, backlinks, search, full editor | Page gate passes |

## P1 ordering

1. Host ports/adapters #17 and data model #6 can run in parallel after scaffold merge; #17 precedes auth/permission work #7/#8.
2. Magic-link auth #7 depends on #6 and #17.
3. Authenticate/permissions/activity #8 depends on #6/#7.
4. Workspace/project API #9 depends on #8. Roles/member API #10 depends on #8 and can run parallel with #9.
5. Tokens #11 depend on #8/#10. Invites #12 depend on #7/#8/#10.
6. Web foundation #13 can start after scaffold independently of server endpoints. Workspace/projects UI #14 depends on #13 and #7/#9 server work. Access/admin UI #15 depends on #13 and #9–#12.
7. Durable Objects spike #18 follows #17; informs Workers adapter and host decision, but does not itself deliver chat.

Server/web lanes may work in parallel only with shared contracts, registry, migrations and generated outputs coordinated. Merge dependencies before dependent work.

## P1.5 ordering

#19 chat data/registry → #20 chat REST → #21 WebSockets using #17/#18 evidence; #22 decisions after #20; #23 summaries after #20/#22; #24 cursors/digest after #20/#22/#23; #25 web chat consumes #13/#14 and backend slices. Some slices may parallelize if contracts/file ownership are coordinated; current owner issue board controls execution.

## P2 and later

Kanban/cards follow P1.5, not before it. Scrum is P2.1; MCP is P3; OAuth P3.1; pages P4. The old v2.0 text calling chat P3 and suggesting Kanban before chat is superseded by owner Q1.

Roadmap gives order. `IMPLEMENTATION_SLICES.md` gives bounded work. GitHub issue/labels determine live assignment. Agents may analyse future phases but cannot implement them without owner-approved issue/phase.
