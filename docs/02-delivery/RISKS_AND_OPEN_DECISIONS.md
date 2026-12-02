# Risks and Open Decisions

## Accepted owner decisions

| ID | Decision | Consequence |
|---|---|---|
| D1 | P1 workspaces/projects and mandatory access controls first | Roles/permissions/tokens required from start. |
| D2 | Copy/adapt Books modules now; extract shared core later | Independent Hub repo; record source commits in ADR 0005. |
| D3 | Repo `avuny/hub`; no mobile in v1/v2.0 | Do not scaffold mobile. |
| D4 | `avuny/core` extraction after Hub P1; core-shaped boundaries now | Do not build core first. |
| D5 | Neutral `tenant` in code; product-specific visible labels/URLs | ADR 0003/0004. |
| D6 | Shared admin deployable; product vocabulary in tenant URLs; billing UI after core plans | Not current Hub P1 scope. |
| D7 | Owner scaffolds; designated bots build server/web P1 lanes | Issue labels define ownership. |
| D8 | Chat uses WebSockets | Polling-only is unacceptable. |
| D9 | Host-independent ports, PostgreSQL source of truth; Workers+DO first candidate, Node fallback | Final host requires evidence and owner choice. |
| Q1 | Thin chat with summaries immediately after P1, before Kanban | P1.5 includes summaries; P2 follows. |
| Q2 | Chat groups at workspace and project levels | Both levels in scope. |
| Q3 | Kanban first, Scrum P2.1 | No Scrum in P2 baseline. |
| Q4 | Assignee may be anyone with `work:card`; bot included | Same rule for all member kinds. |
| Q5 | Bot default full-history read permission is removable | `read_history:chat` must be a permission. |
| Q6 | Bot token writes summaries; Hub calls no LLM | No server-side LLM. |
| Q8 | Human sign-in is magic link only; GitHub OAuth later | Supersedes stale password/OAuth prose. |
| Q12 | Usernames global across Hub | Global unique constraint. |
| Q13 | Card discussions in chat; no card comments | Avoid card comments. |
| Q14 | Project template fixed after creation | No template conversion. |

## Open decisions needing owner confirmation

| ID | Question | Existing proposal/evidence | Next step |
|---|---|---|---|
| OPEN-01 | Final host: Workers+DO or Node? | Workers+DO first candidate; Node fallback; issue #18 tests. | Review #18 evidence and update ADR 0007; no production claim before. |
| OPEN-02 | Workers DB driver? | Neon driver vs Hyperdrive/Postgres driver open. | Report real transaction behaviour/config/latency in #18. |
| OPEN-03 | Workspace-level chat-group cap? | #19 proposes `HUB_MAX_CHAT_GROUPS_PER_WORKSPACE=10`, asks owner. | Confirm before enforcing as final product default. |
| OPEN-04 | Production email provider? | `EmailSender` port; #7 console dev + SMTP env; older spec mentioned Resend. | Keep port; make local dev work; confirm production provider/env before rollout. |
| OPEN-05 | MCP OAuth registration: DCR or CIMD? | Original spec permits either. | Decide in P3.1 after current vendor compatibility check. |
| OPEN-06 | Final adapter signatures | #17 says sketches fixed by implementation. | Sync this doc from code and contract tests when #17 merges. |
| OPEN-07 | Detailed P2+ issues/specs | Requirements exist, issue IDs not present in current registry. | Create/approve issues before implementation. |

## Source inconsistencies resolved

1. Old spec chat phase P3 → owner decision and issues #19–#25 make it P1.5.
2. Old suggested Kanban-before-chat order → Q1 says chat with summaries before Kanban.
3. Old password/GitHub OAuth prose → issue #7/Q8 choose magic link only for P1.
4. Node-only assumption → D9/ADR 0007 host-agnostic; final host open.
5. Separate Identity/Member spec model → issue #6 one member row; ADR 0006 required output.
6. Email provider differs (Resend vs generic SMTP); port is settled, provider is not.
7. Workspace chat-group cap 10 is proposed, not confirmed.

## Risk register

| Risk | Why it matters | Mitigation |
|---|---|---|
| Hierarchical RBAC | Deny/scope rules can expose sibling projects | Test evaluator and isolation before feature routes. |
| Host portability | DO hibernation, DB transactions and Worker CPU limits affect architecture | Spike with representative workload and contract suite. |
| Summary provenance | Unsupported agent text can become false team memory | Require source IDs, verify quotes, keep Decisions authoritative. |
| Token compromise | Broad bot token can read history or perform actions | Hash-only, one-time reveal, minimal scopes, expiry/revoke/rate limit/audit. |
| Docs drift | Agents implement old phases/assumptions | Single source, update issue/spec/decision/registry together. |
| Premature core abstraction | Generalization adds complexity without validated seams | Wait until Hub P1; keep product features in Hub. |
| Scope expansion | Board/chat/editor/MCP can become several products | Respect phase gates and non-goals. |
