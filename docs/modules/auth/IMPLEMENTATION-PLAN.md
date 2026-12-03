# Authentication, sessions and authorization core: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #7, #8. Suggested owner: Avuny-Bot-008 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/core/auth/ and core/permissions/ and core/activity/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | Read AGENTS.md, P1-CONVENTIONS, this SPEC, books auth reference, issues #7 and #8 | Open decisions A1 to A7 logged with defaults |
| 1 Contracts | AUTH-01 | contracts tests green |
| 2 Database | AUTH-02 | migration applies |
| 3 Server | AUTH-03 to AUTH-06, AUTH-08 to AUTH-10 | typecheck, lint, unit green |
| 4 Server tests | AUTH-07 | `pnpm test:int` green |
| 5 Web | none here (issue #14 owns the screens) | - |
| 6 Close | AUTH-11 | CI green, definition of done |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| AUTH-01 | 1 | Contracts: `packages/contracts/src/auth/` schemas (request, verify, me, MyPermissions), errors, locales en and ar (incl. email template keys). Registry: no change. | `pnpm --filter @avuny/hub-contracts test` green, locale parity test passes |
| AUTH-02 | 2 | Migration: `core_users`, `core_sessions`, `core_magic_links`, `core_activity_log` (coordinate with #6: do not duplicate tables it already created; add only what is missing, SPEC section 5). | Migration applies on an empty test DB; constraint tests pass (username pattern, unique email, unique hashes) |
| AUTH-03 | 3 | Crypto helpers with Web Crypto and `jose`: random bytes, SHA-256 hex, HS256 sign and verify. Fake `Clock` and `Random` for tests. | Unit tests green; grep shows no `node:crypto` or `process.env` in `core/auth` |
| AUTH-04 | 3 | Magic link service (request, verify) with rate limits through `RateLimiter`, `EmailSender` port with console and SMTP backends, templates en and ar. | Unit tests for R1 to R7 green with fakes |
| AUTH-05 | 3 | Session service: create, access verify with session row load, refresh with rotation and reuse detection, sign-out, `auth.sweep` job. | Unit tests for R8 to R11 green |
| AUTH-06 | 3 | Routes: `/auth/magic-link`, `/auth/magic-link/verify`, `/auth/refresh`, `/auth/sign-out`, `/auth/me`; cookie helper; Origin check; mount in `app.ts`; `.env.example` and Config schema. | `pnpm typecheck lint test` green; OpenAPI prints the five routes |
| AUTH-07 | 4 | Route integration tests for AC1 to AC7 on the real DB (dev console link read through a test `EmailSender` fake). | `pnpm test:int` green for the auth suite |
| AUTH-08 | 3 | Isolation tests FIRST (AC8 to AC10): two tenants, two projects (use a minimal project table or test scope resolver), scoped assignments. Then `ScopeResolver` registry, `PermissionService` (effective, can, require, snapshot, cache, invalidate), `assertGrantsAll` (scope-aware), `coversRestrictedForBots`. | AC8 to AC13, AC16 tests green, written before the service code (commit order shows it) |
| AUTH-09 | 3 | `authenticate` middleware: strategy interface, session strategy, token strategy stub (401), modes `user` and `tenant`, `TenantContext`, 404 for non-members and other tenants, `requirePermission` helper and startup check of route permission keys. | AC10, AC14 green; middleware unit tests with fake strategies |
| AUTH-10 | 3 | `ActivityLog` port plus Postgres writer; registry event validation; `GET /workspaces/{wid}/me/permissions` route. | AC15 green |
| AUTH-11 | 6 | Close: PROGRESS, REGISTRY row, ADR 0005 (books auth copy with commit), update AGENTS.md section 5 env notes, PR to `dev` linking #7 and #8 (two PRs are fine: sign-in, then authorization core). | Definition of done in P1-CONVENTIONS section 11 |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
