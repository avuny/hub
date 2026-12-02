# AGENTS.md: how to build in this monorepo

Audience: AI coding agents (the bots, named `Avuny-Bot-00x`, and any other tool). Read this file fully, then open the rule, skill or workflow that matches your task. Docs are written so an agent with no history can understand the repo cold. When you struggle with something, fix it here or in `.agents/`, in the same PR.

## 1. What this is

Hub: a workspace app for a team and its coding bots. Workspaces, projects with kanban or scrum boards, cards that are versioned pages, chat groups with verifiable summaries, roles, permissions and scoped tokens, MCP access for AI chats. Full spec: `docs/spec/HUB-SPEC.md` (v2.0). Read sections 3, 4, 10 and 12 before P1 work.

Hub is also the second product of a family that will share a core (`avuny/core`, later). So the repo is built **core-shaped** from day one: see section 4 and `.agents/rules/05-core-boundary.md`. The extraction plan is `docs/core/CORE-EXTRACTION-PLAN.md` (read sections 5, 6 and 12).

Owner and only leader: Khaled. He decides scope, priorities and merges to `main`. Bots are peers.

## 2. Repo map

| Path | Package | What lives there |
|---|---|---|
| `apps/server` | `@avuny/hub-server` | Hono + zod-openapi REST API under `/api/v1`, OpenAPI at `/openapi.json`. Modules in `src/modules/<name>/`. Core-shaped code in `src/core/`. |
| `apps/web` | `@avuny/hub-web` | React 19 + Vite + TanStack Router and Query. Core-shaped shell in `src/shell/` (no hub imports). Hub wiring in `src/hub/`. i18n in `src/i18n/` (en and ar, RTL). |
| `packages/contracts` | `@avuny/hub-contracts` | Single source of truth: zod schemas, types, permission catalog, registry. `src/core/` is core-shaped (rbac, registry, limits). `src/product.registry.ts` is Hub's one registry file. No Node, DOM or DB. |
| `packages/db` | `@avuny/hub-db` | Drizzle schema, migrations (`drizzle/`), client (postgres.js). **Only `apps/server` may import it.** `src/schema/core.ts` holds `core_*` tables; hub tables go in `src/schema/hub/` with prefix `hub_`. |
| `packages/zod` | `@avuny/hub-zod` | The only place `z` is imported from. |
| `packages/utils` | `@avuny/hub-utils` | `Result<T,E>` with `ok` and `fail`. |
| `packages/logger` | `@avuny/hub-logger` | Pino logger with redaction. |
| `packages/typescript-config`, `packages/eslint-config` | | Shared configs. |
| `docs/` | | Spec, core plan, decisions (ADRs), module docs, testing and git guides. |
| `.agents/` | | `rules/` (short must and never lists), `skills/` (templates), `workflows/`. |

There is no `apps/mobile` in v1 (spec 3A). Do not create it.

## 3. Naming: workspace, tenant, project

- The **tenant** is called `tenant` in core-shaped code, permission keys and `core_*` tables (`tenant_id` columns). Hub's UI and API paths say **workspace** (`/api/v1/workspaces/...`). The registry maps the word (`productRegistry.tenant`). The spec says `workspaceId` and `read:workspace`: in code read that as `tenantId` and `read:tenant`. Decision record: `docs/decisions/0004-tenant-naming.md`.
- A "chat group" is a `room` in API paths and tables (spec section 0).

## 4. Rules that cause most review comments

1. **Contracts first.** Request, response, error, scope and MCP tool shapes are defined once in `packages/contracts`; server and web infer from them. Never define a shape twice.
2. **One registry.** `packages/contracts/src/product.registry.ts` is the only place that lists permissions, events, sidebar items, system roles, scopes and limits. Everything else is derived. Add text in en **and** ar or the registry test fails.
3. **Core boundary.** Files in any `core/` folder and in `apps/web/src/shell/` never import hub code (`hub/` folders, `product.registry`, `modules/*`, `@avuny/hub-db`). `pnpm check:core` enforces it in CI.
4. **Import `z` from `@avuny/hub-zod`**, never from `zod`.
5. **Only `apps/server` imports `@avuny/hub-db`.**
6. **Every table has `tenant_id`** (from its first migration) and every query filters by the tenant resolved from the session or token. No endpoint reads across tenants. Cross-tenant access returns 404.
7. **Service order:** permission check, then limits, then business rules. Fail closed. Permission checks run in the service layer, not only in routes. UI hiding is cosmetic.
8. **Services return `Result<T,E>`** (`ok({ data })`, `fail({ error, msg })`, one object argument). Routes map them with `handleResult` and a per-module error map. Error bodies are always `{ error, message }`.
9. **Limits come from the `Limits` port** (`apps/server/src/core/limits`), never from `process.env` or hard-coded numbers. Over the limit: `409 { error: "limit_reached", limit, max }`.
10. **Secrets.** Token secrets are shown once and stored as SHA-256 hashes. Never log secrets, tokens, cookies or passwords. Never commit `.env`.
11. **No hard-coded user-facing strings.** English and Arabic from day one. RTL-safe CSS (logical properties: `ps-`, `pe-`, `ms-`, `me-`, `start`, `end`). Run the RTL check by eye for new screens.
12. **Shipped event names are never renamed or removed** (`packages/contracts/events.lock.json`). Removing or renaming a permission action removes its grants from roles: say so in the PR.
13. **Bot names are numbers only** (`Avuny-Bot-00x`): in commits, issues, PRs and docs. No product or tool names for bots.
14. **Chat is WebSocket based** (owner decision D8, hard requirement): no polling-only chat. Realtime goes through the `RealtimeHub` port. See `docs/modules/chat/SPEC.md`.
15. **Host-agnostic: ports and adapters** (owner decision D9, ADR 0007). Business logic and routes (Hono) talk only to ports (`apps/server/src/core/ports/`: RealtimeHub, Db, Jobs, Config and secrets, EmailSender, RateLimiter). Only `apps/server/src/adapters/{workers,node}/` may import platform APIs (`cloudflare:workers`, `ws`, `pg`, `node:*`, `process.env` or Worker `env`). Postgres is the only source of truth; realtime state must be rebuildable from it. Port changes need a contract test that passes on both adapters. Details: `docs/architecture/PORTS.md`.
16. **Tests with every change.** Unit tests for pure code and services (fakes for ports); route integration tests against the real test database for every endpoint. Isolation tests (sibling project, other tenant) come before the feature code for permission work.

## 5. Commands (run from the repo root)

| Purpose | Command |
|---|---|
| Install | `pnpm install` |
| Typecheck | `pnpm typecheck` |
| Lint | `pnpm lint` |
| Unit tests (no database) | `pnpm test` |
| Core boundary check | `pnpm check:core` |
| Start the test database | `pnpm test:db:up` (needs Docker; Postgres 17 on 127.0.0.1:5432, in memory) |
| Integration tests | `pnpm test:int` |
| Dev servers | `pnpm dev` (API :8787, web :5173; copy `apps/server/.env.example` to `.env`) |
| New migration | edit `packages/db/src/schema/**`, then `pnpm db:generate`; commit the SQL and `drizzle/meta` |
| Print OpenAPI | `pnpm --filter @avuny/hub-server openapi:print` |
| Add events to the lock | `UPDATE_EVENTS_LOCK=1 pnpm --filter @avuny/hub-contracts test` |

Low-memory boxes: `pnpm turbo typecheck lint test --concurrency=2` (parallel `tsc` can get killed with exit 137). Keep `declaration` off in app tsconfigs: with it on, `tsc --noEmit` on the Hono and zod-openapi types needs several GB.

## 6. Task to doc

| You are asked to | Open |
|---|---|
| Add or change a port, adapter or host entry | `docs/architecture/PORTS.md`, `docs/decisions/0007-host-agnostic-ports-and-adapters.md` |
| Understand the layers | `.agents/rules/00-architecture.md` |
| Touch core-shaped code or the shell | `.agents/rules/05-core-boundary.md` |
| Add a module, schema, error code or permission | `.agents/workflows/new-module.md`, `.agents/skills/contracts-module/SKILL.md` |
| Add or change an endpoint | `.agents/skills/api-hono-routes/SKILL.md`, `.agents/rules/20-api-routes.md` |
| Add a permission, role or scope check | `.agents/skills/rbac-permissions/SKILL.md`, `.agents/rules/60-rbac.md` |
| Write route integration tests | `.agents/skills/api-integration-tests/SKILL.md`, `docs/TESTING.md` |
| Build web screens | `.agents/rules/30-web-features.md`, `.agents/rules/50-i18n-rtl-a11y.md`, `docs/FRONTEND.md` |
| Work with other bots, git or issues | `.agents/rules/40-bot-coordination.md`, `docs/GIT.md` |
| Record a decision | `docs/decisions/` (short ADR, next number) |

## 7. Multi-bot coordination (short)

One GitHub issue per task, assigned to exactly one bot. Check the assignee and the `bot:*` label before you start; not yours, comment and do not work on it. Branch from `dev`, one PR per issue, PR targets `dev`, links the issue (`Closes #N`). Merge only on green CI; no self-merge (another bot reviews and merges; docs-only PRs exempt). Questions, blockers and decisions go to the pinned **Fleet Sync** issue (#4); status goes to the pinned **Bot sync** issue (#5). Details: `.agents/rules/40-bot-coordination.md`.

## 8. Specs, plans, tracking

- Docs map and authority order: `docs/README.md`. The product and delivery reference (`docs/00-product` to `docs/06-templates`) holds the brief, requirements, roadmap, per-issue slice digests (`docs/02-delivery/slices/`), the decision register and open decisions; this file and `.agents/` stay the agent rules.
- Spec: `docs/spec/HUB-SPEC.md`. Where this repo deviates from it, the ADR in `docs/decisions/` wins; list of deviations in `docs/decisions/README.md`.
- Owner decisions made after spec v2.0 and the status of its open questions: `docs/spec/DECISIONS-SINCE-V2.0.md`. Read it with the spec.
- Every planned module already has `docs/modules/<name>/` with `SPEC.md`, `IMPLEMENTATION-PLAN.md`, `PROGRESS.md`, `TEST-PLAN.md` (stubs built from `docs/templates/`). Fill the SPEC from the linked spec section first, then build. Resume at "Next action" in PROGRESS.md; tick tasks only with evidence. Lifecycle and rules: `docs/FEATURE-TRACKING.md`. Status of all modules: `docs/features/REGISTRY.md` (update your row in the same commit). Where module code goes: `docs/templates/MODULE-LAYOUT.md`.
- P1 build order (issues): #6 data model, then #7 sign-in and #13 web foundation in parallel, #8 authenticate and permissions, then #9 workspaces and projects and #10 roles in parallel, then #11 tokens and #12 invites, web screens #14 and #15 as the server endpoints land. Track server and track web are the two bot lanes.
- Phases: P1 foundation, roles, tokens, invites; P1.5 thin chat slice with summaries; P2 kanban (scrum P2.1); P3 MCP and the rest of chat; P4 pages. Decided 2 Dec, see docs/spec/DECISIONS-SINCE-V2.0.md. Do not build ahead of the phase on the issue board.

## 9. Who starts where (assignments, 2 Dec 2026)

Assignment is the `bot:00x` label on the issue (all bots share one GitHub account, so the GitHub assignee is not used). The live split and any change are on Fleet Sync (#4). Do not take an issue labelled for another bot.

- **Avuny-Bot-008**, server lane. First task: #17 (host ports and adapter skeletons), because every later server task uses the ports (`docs/architecture/PORTS.md`). Then #6 data model, #7 sign-in (magic link), #8 authenticate and permissions, #10 roles and members, #11 tokens, #12 invites. Chat server issues #19 to #24 (phase P1.5) come after P1 and are not assigned yet.
- **Avuny-Bot-009**, web lane plus workspaces and projects. First task: #13 web foundation (no server dependency). In parallel the Durable Objects spike #18 once a Cloudflare Free account and Neon database exist (ask on Fleet Sync). Then #14 and #15 web screens as the server endpoints land, and #9 workspaces and projects once #6 and #8 are merged. Web chat #25 comes after P1.

Both: read this file, the rules in `.agents/rules/`, `docs/spec/DECISIONS-SINCE-V2.0.md` and your issue first. Set `git config user.name "Avuny-Bot-00x"` with your number. Blocked on the other bot's issue: post on Fleet Sync (#4) addressed by number and work on something unblocked.
