# Decisions since spec v2.0

`HUB-SPEC.md` is the v2.0 text, unchanged. This file lists what the owner (Khaled) decided in chat after v2.0 was written, and what is still open. Where this file or an ADR (`docs/decisions/`) differs from the spec, this file and the ADR win. Dates are 2 Dec 2026, Cairo time. Each decision traces to his own message in the owner chat.

## A. Decisions and where they apply

| # | Decision | When | Effect on the spec |
|---|---|---|---|
| D1 | Build order: workspaces and projects, then kanban, then chat. Roles, permissions and tokens are mandatory from the start. | 11:02 | Already the P1 to P4 order in v2.0 §13. Replaces the earlier "chat first" phasing. |
| D2 | Reuse authentication, roles, permissions and similar parts from avuny/books. | 11:02 to 11:03 | Matches §3F. Method (copy and adapt) is recorded in ADR 0005. |
| D3 | Repo is `avuny/hub`; no mobile app in v1. | 9:19 to 1:34 | Placeholder name in the spec is now final for now (rename later is possible). |
| D4 | Shared core is a real goal: `avuny/core` is extracted after Hub P1, not built first. Hub is scaffolded core-shaped (registry file, `core_*` tables, no hub imports in core folders). | 11:45 to 1:21 | New. Core plan: `docs/core/CORE-EXTRACTION-PLAN.md` (v1.1). |
| D5 | Core plan §11 questions 1 to 6: Khaled agreed to all defaults ("I agree with all ur default answers", 1:21 pm). Defaults are the plan's recommended answers: tenant in code with labels per product, private GitHub Packages, `core_` prefix, one owner bot for core, and so on. The exact text of each is also in the Fleet Sync issue (#4) decisions log. | 13:21 | New. Drives ADR 0003 and 0004. |
| D6 | Core plan §12 questions 7 to 9 ("Defaults", 2:13 pm): admin ships as a deployable app; tenant URLs keep each product's word (`/workspace` in Hub); billing UI comes after core plans (phase 5). | 14:13 | New. Shared admin app and UI shell, sidebar and tenant switcher driven by the registry. |
| D7 | The assistant scaffolds the repo; two other new bots build the P1 lanes (server and web). | 14:14 | Issues #6 to #15, tracks `server` and `web`. Bot numbers not yet given. |

| D8 | **Chat uses WebSockets (hard requirement).** Messages, mentions and room events are pushed to connected clients (web, bots, MCP bridge) over WebSockets, on whichever host runs Hub (see D9). REST stays for history, writes by simple clients and catch-up (cursors, digests). Polling alone is not acceptable for chat. | 16:44 | Replaces v2.0 text that assumed polling bots and SSE "later" (spec sections 5.4, 7, 8, 15 Q6 note). New; see ADR 0002. |
| D9 | **Host-agnostic from day one (ports and adapters).** Business logic and the REST API (Hono) only talk to ports (RealtimeHub, Db, Jobs, Config and secrets); only adapters import platform APIs; Postgres is the only source of truth; shared contract tests run against both realtime adapters. Two hosts: Cloudflare Workers plus Durable Objects plus Neon, or Node plus `ws` plus a `pg` pool. **Host choice is open: Workers plus Durable Objects first, Node as fallback**, decided after a Durable Objects spike. WebSockets stay a hard requirement. | 16:55 | Supersedes the Node-only default of ADR 0002 and the "Q9: Node and Postgres" reading below. See `docs/architecture/PORTS.md` and ADR 0007. |

Issues written for D8 and D9: P1a-0 host ports and adapters (#17), P1a-0s Durable Objects spike (#18), thin chat slice P1.5-1 to P1.5-7 (#19 to #25). Issue #7 is magic link only (Q8).

## B. Where the repo differs from the spec text (consequence of the above)

1. `workspaceId` in the spec is `tenant_id` in columns and code; `read:workspace` is `read:tenant`. API paths and UI say workspace (ADR 0004, D5).
2. Core-shaped tables are `core_*`, Hub tables `hub_*` (core plan §6).
3. Identity and member are one table row (ADR 0006, to be written by the #6 bot).
4. Runtime: Postgres is fixed. The host (Workers plus Durable Objects, or Node) is open and the code is host-agnostic (D9, ADR 0007). The scaffold currently runs on Node.

## C. Spec section 15 open questions: answers

Khaled answered these on 2 Dec 2026 at 4:41 pm (WhatsApp, relayed). They replace the v2.0 assumptions where different.

| Q | Topic | Decision |
|---|---|---|
| Q1 | Thin chat slice | Yes: a thin chat slice right after P1, **with summaries** (not without, as v2.0 assumed). Build order is P1, thin chat with summaries, then P2 kanban. Re-order the issue board accordingly. |
| Q2 | Chat group level | Chat groups exist at workspace level and at project level. |
| Q3 | Scrum | Kanban first, scrum as P2.1. |
| Q4 | Card assignee | Anyone whose role includes the assign permission can be assigned, bots included. |
| Q5 | Bot history reading | The Bot role keeps full-history reading as a permission that can be removed. |
| Q6 | Who writes summaries | A bot holding a token writes them. The hub calls no LLM. |
| Q7 | Limits | Workspaces per user: 3. Projects per workspace: 10. Chat groups per project: 10. All configured by env. |
| Q8 | Human sign-in | Magic link only. GitHub OAuth later. (This replaces the books email and password plus OTP reuse for sign-in; the "copy and adapt auth" scope in issue #7 changes.) |
| Q9 | Hosting and runtime | First answer (4:41 pm): Node and Postgres. Superseded at 4:55 pm by D9: host-agnostic, Workers plus Durable Objects first, Node fallback, open until the spike. Postgres stays. |
| Q10 | Reuse method | Copy and adapt from books now, extract to core later (D2, D4). |
| Q11 | Repo name and builder | `avuny/hub`; the two new bots build (D3, D7). Bot numbers pending. |
| Q12 | Usernames | Global across the hub. |
| Q13 | Card discussion | In the chat group only. No card comments. |
| Q14 | Template | Fixed after creation. |

Effects: ADR 0002 is accepted as the scaffold runtime (default host superseded by ADR 0007). Issue #7 (sign-in) is magic link, not password plus OTP. The chat-groups, chat, decisions, summaries and cursors-digest module docs are now labelled P1.5; mcp stays P3. Spec section numbers still say P3; the stubs and registry are the current phase labels. Scoped tokens still reach chat through the same permission model.

## D. Other standing decisions

- Bot names are numbers only (`Avuny-Bot-00x`).
- Merge on green CI only, no self-merge; `dev` to `main` is Khaled's call.
- Docs live in the repo and stay token-efficient so a new agent understands the repo cold.
