# Owner Decision Register and ADR Index

**Source baseline:** `docs/spec/DECISIONS-SINCE-V2.0.md`, `docs/decisions/README.md`, ADR 0004/0005/0007 and issues #6–#25, reviewed 2 December 2026.

Khaled is product/architecture decision owner and owns releases to `main`. Accepted entries override older prose; agents must not promote open questions to decisions.

## Accepted decisions

| ID | Status | Decision | Consequence |
|---|---|---|---|
| D1 | Accepted | Workspace/project foundation with roles/permissions/tokens mandatory from start. | P1 access baseline. |
| D2 | Accepted | Copy/adapt Books capabilities now; extract shared core later. | Hub stays independent; source commits recorded in ADR 0005. |
| D3 | Accepted | Repo is `avuny/hub`; no mobile v1/v2.0. | Do not scaffold mobile. |
| D4 | Accepted | Extract `avuny/core` after Hub P1; keep core-shaped boundaries now. | Do not build generic core first. |
| D5 | Accepted | Neutral `tenant` code/database term; product label/URL from registry. | ADR 0003/0004; Hub UI/API says workspace. |
| D6 | Accepted | Shared admin deployable; product tenant vocabulary in URLs; billing UI after core plans. | Not Hub P1 scope. |
| D7 | Accepted | Owner scaffolds; assigned bots deliver P1 server/web lanes. | Issue labels control ownership. |
| D8 | Accepted | Chat realtime requires WebSockets. | Polling-only is invalid. |
| D9 | Accepted; host open | Host-independent ports; platform APIs in adapters; Postgres source of truth; Workers+DO candidate first, Node fallback. | #18 evidence then owner host choice/ADR 0007. |
| Q1 | Accepted | Thin chat including summaries immediately after P1 and before Kanban. | P1.5 chat+summaries; P2 follows. |
| Q2 | Accepted | Chat groups at workspace and project levels. | Both levels in domain model. |
| Q3 | Accepted | Kanban first; Scrum P2.1. | No Scrum in P2 baseline. |
| Q4 | Accepted | Anyone with `work:card` at project scope may be assigned, bots included. | Same rule for human/bot. |
| Q5 | Accepted | Bot full-history permission defaults on but is removable. | `read_history:chat` permission. |
| Q6 | Accepted | Bot token writes summaries; Hub calls no LLM. | No server-side LLM integration/key. |
| Q8 | Accepted | Human sign-in magic link only in P1. | Password and GitHub OAuth deferred. |
| Q12 | Accepted | Usernames globally unique. | Global unique constraint. |
| Q13 | Accepted | Card discussion in chat, no card comments. | Keep card scope bounded. |
| Q14 | Accepted | Project template fixed at creation. | No conversion feature. |

## ADR index

| ADR | Status | Summary |
|---|---|---|
| 0001 | Accepted | Monorepo structure and tooling. |
| 0002 | Accepted; host default superseded | Runtime/database driver scaffold; Node is no longer the only runtime assumption; PostgreSQL remains. |
| 0003 | Accepted | One product registry and core-shaped folders. |
| 0004 | Accepted | `tenant` in code/tables; `workspace` in Hub UI/API; old `workspaceId` maps to `tenantId`/`tenant_id`. |
| 0005 | Living record | Books copies and origin commit; initial source `c402544` on Books `dev`, 2 Dec 2026. |
| 0006 | Required output of #6 | One-row Identity/Member model is decided; verify the ADR created by data slice #6. |
| 0007 | Accepted; host choice open | Ports/adapters; Workers+DO candidate; Node fallback; spike determines owner decision. |

## Open decisions

See `02-delivery/RISKS_AND_OPEN_DECISIONS.md`: final host, Workers DB driver, workspace chat-group cap, production email provider, MCP OAuth registration, final adapter signatures and P2+ tickets.

## New ADR process

Use `06-templates/ADR_TEMPLATE.md`. Mark accepted only after owner confirmation or explicit accepted ADR. Update this register and affected docs in same PR. Preserve superseded decisions for audit; never rewrite history silently.
