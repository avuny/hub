# AGENTS.md — Avuny Hub Repository Guide

Read this file fully before coding. Product/delivery docs begin at `docs/README.md`.

## 1. Product

Hub is a workspace/project collaboration product for humans and coding agents: projects/boards/cards, persistent chat, pinned decisions, source-verifiable summaries, roles/permissions/scoped tokens and MCP. Approved order: P1 foundation/access → P1.5 chat with summaries → P2 Kanban/cards → P2.1 Scrum → P3 MCP → P3.1 OAuth → P4 pages. No mobile in v1/v2.0. Read `docs/00-product/PRODUCT_BRIEF.md` and `docs/02-delivery/ROADMAP.md`.

Owner and decision authority: Khaled. He sets scope/priorities, resolves product/architecture decisions and owns releases to `main`.

## 2. Repository map

| Path | Responsibility |
|---|---|
| `apps/server` | Hono API/services; only app importing `@avuny/hub-db` |
| `apps/web` | React/Vite/TanStack UI; generic shell in `src/shell`, Hub wiring in product folders |
| `packages/contracts` | Zod schemas, types, registry, permissions, events |
| `packages/db` | Drizzle schema/migrations |
| `packages/zod` | Central Zod instance |
| `packages/utils` | Result and pure utilities |
| `packages/logger` | Structured logging/redaction |
| `docs/` | Requirements, architecture, roadmap, modules, agent system, decisions |
| `.agents/` | Rules, skills, workflows |

No `apps/mobile` in v1/v2.0; do not create it.

## 3. Naming and tenancy

Workspace is product/API term; core code, permissions and DB use `tenant` (`tenant_id`, `tenantId`). ADR 0004 is authoritative. Chat group is `room` in API/table/tool names and “chat group” in UI. Every tenant-owned table has `tenant_id` from first migration; global user/session are explicit exceptions in issue #6. Every query/event is tenant-filtered. Cross-tenant resource is 404.

## 4. Non-negotiable architecture rules

1. Contracts first: API/event/MCP shapes live once in `packages/contracts`.
2. One registry: `packages/contracts/src/product.registry.ts` owns permissions, activity events, sidebar, roles and limit metadata.
3. Import `z` from `@avuny/hub-zod`.
4. Only `apps/server` imports `@avuny/hub-db`.
5. Core-shaped folders and `apps/web/src/shell/` never import Hub modules, product registry values or Hub DB code; `pnpm check:core` enforces this.
6. Server route → service → repository. Repositories own Drizzle; services own rules/permissions; route factories receive deps. Use `Result<T,E>`, `ok`/`fail`.
7. Check auth/permission → limits → business rules. Fail closed. UI hiding is not authorization.
8. Platform APIs live in `apps/server/src/adapters/{workers,node}/` or entrypoints. No direct `process.env`, `node:*`, `ws`, `pg`, `cloudflare:*` in core/modules.
9. PostgreSQL is source of truth. Publish realtime after commit; adapter memory is rebuildable.
10. Never log/return bearer tokens, cookies, passwords, magic links or secret values. Token secret shown once and hash-only stored.
11. English/Arabic from day one. No hard-coded UI strings. Use logical CSS properties; inspect RTL.
12. Shipped event names stable; use events lock. Explain compatibility changes in PR.
13. WebSocket chat is mandatory; polling-only is unacceptable.
14. Test every change: unit fakes, real Postgres integration, isolation/security, Playwright UI. See `docs/04-agents/TESTING_STRATEGY.md`.

## 5. Commands

Run from root; inspect `package.json` before assuming scripts have not changed.

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm check:core
pnpm test:db:up && pnpm test:int
pnpm dev
pnpm db:generate
pnpm codegen
```

Low-memory environments may need Turbo concurrency 2. Never point tests at shared/production DB.

## 6. Task workflow

Read `docs/04-agents/START_HERE.md`, assigned GitHub issue, module brief and decision register. One issue per bot, exact `bot:*` label; not yours: do not work on it. Confirm prerequisites merged. Branch from `dev`; one PR to `dev`; conventional commit; link issue. No self-merge; green CI. `main` release requires Khaled.

## 7. Docs/decisions

`docs/README.md` defines authority. Accepted decisions/ADRs supersede old prose. Requirements in `docs/00-product/`, architecture `docs/01-architecture/`, plan/slices `docs/02-delivery/`, module briefs `docs/03-modules/`. Do not silently change requirements. Raise ambiguity on Fleet Sync (#4) with default and impact. Update docs/tests/progress in same PR.

## 8. Multi-bot coordination

One issue per task and one bot owns it. Bot assignment is via `bot:*` label, not shared GitHub account assignee. Questions/blockers go to Fleet Sync (#4); status/handoffs to Bot sync (#5). Check Fleet Sync about every 30 minutes, not continuously. Do not build on unmerged dependency; work elsewhere while blocked.

Set `git config user.name "Avuny-Bot-00x"` with your bot number. Keep configured email; don't rewrite pushed commits. Another bot reviews/merges (docs-only exemption per repo rules). `dev`→`main` is owner-controlled.
