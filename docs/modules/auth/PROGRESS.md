# PROGRESS: Authentication, sessions and authorization core

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-008, see AGENTS.md section 9) |
| Issue | #7, #8 |
| Current phase | Phase 0 |
| Tasks done | 0 / 11 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **AUTH-01**: Contracts: `packages/contracts/src/auth/` schemas (request, verify, me, MyPermissions), errors, locales en and ar (incl. First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | Read AGENTS.md, P1-CONVENTIONS, this SPEC, books auth reference, issues #7 and #8 | Open decisions A1 to A7 logged with defaults | [ ] |
| 1 | Contracts | AUTH-01 | contracts tests green | [ ] |
| 2 | Database | AUTH-02 | migration applies | [ ] |
| 3 | Server | AUTH-03 to AUTH-06, AUTH-08 to AUTH-10 | typecheck, lint, unit green | [ ] |
| 4 | Server tests | AUTH-07 | `pnpm test:int` green | [ ] |
| 5 | Web | none here (issue #14 owns the screens) | - | [ ] |
| 6 | Close | AUTH-11 | CI green, definition of done | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| AUTH-01 | Contracts: `packages/contracts/src/auth/` schemas (request, verify, me, MyPermissions), errors, locales en and ar (incl. email template keys). Registry: no change. | `pnpm --filter @avuny/hub-contracts test` green, locale parity test passes | [ ] |
| AUTH-02 | Migration: `core_users`, `core_sessions`, `core_magic_links`, `core_activity_log` (coordinate with #6: do not duplicate tables it already created; add only what is missing, SPEC section 5). | Migration applies on an empty test DB; constraint tests pass (username pattern, unique email, unique hashes) | [ ] |
| AUTH-03 | Crypto helpers with Web Crypto and `jose`: random bytes, SHA-256 hex, HS256 sign and verify. Fake `Clock` and `Random` for tests. | Unit tests green; grep shows no `node:crypto` or `process.env` in `core/auth` | [ ] |
| AUTH-04 | Magic link service (request, verify) with rate limits through `RateLimiter`, `EmailSender` port with console and SMTP backends, templates en and ar. | Unit tests for R1 to R7 green with fakes | [ ] |
| AUTH-05 | Session service: create, access verify with session row load, refresh with rotation and reuse detection, sign-out, `auth.sweep` job. | Unit tests for R8 to R11 green | [ ] |
| AUTH-06 | Routes: `/auth/magic-link`, `/auth/magic-link/verify`, `/auth/refresh`, `/auth/sign-out`, `/auth/me`; cookie helper; Origin check; mount in `app.ts`; `.env.example` and Config schema. | `pnpm typecheck lint test` green; OpenAPI prints the five routes | [ ] |
| AUTH-07 | Route integration tests for AC1 to AC7 on the real DB (dev console link read through a test `EmailSender` fake). | `pnpm test:int` green for the auth suite | [ ] |
| AUTH-08 | Isolation tests FIRST (AC8 to AC10): two tenants, two projects (use a minimal project table or test scope resolver), scoped assignments. Then `ScopeResolver` registry, `PermissionService` (effective, can, require, snapshot, cache, invalidate), `assertGrantsAll` (scope-aware), `coversRestrictedForBots`. | AC8 to AC13, AC16 tests green, written before the service code (commit order shows it) | [ ] |
| AUTH-09 | `authenticate` middleware: strategy interface, session strategy, token strategy stub (401), modes `user` and `tenant`, `TenantContext`, 404 for non-members and other tenants, `requirePermission` helper and startup check of route permission keys. | AC10, AC14 green; middleware unit tests with fake strategies | [ ] |
| AUTH-10 | `ActivityLog` port plus Postgres writer; registry event validation; `GET /workspaces/{wid}/me/permissions` route. | AC15 green | [ ] |
| AUTH-11 | Close: PROGRESS, REGISTRY row, ADR 0005 (books auth copy with commit), update AGENTS.md section 5 env notes, PR to `dev` linking #7 and #8 (two PRs are fine: sign-in, then authorization core). | Definition of done in P1-CONVENTIONS section 11 | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| A1 | Access TTL 15 min, refresh 30 days sliding, absolute 90 days. Default: as written | open (not in spec) | |
| A2 | Rate limit numbers (5 per email, 20 per IP per hour). Default: as written | open (not in spec) | |
| A3 | Production email provider (spec says Resend, issue #7 says SMTP behind the `EmailSender` port). Default: console in dev, SMTP in prod via env; Resend adapter later | open, blocks production only | |
| A4 | `WEB_APP_URL` and cookie domain for production. Default: local dev: web 5173 and API 8787 on `localhost` (same site) | open, blocks deploy only | |
| A5 | Permission cache TTL. Default: 60 s on Node, 0 on Workers (in-memory invalidation does not cross Worker isolates) | open | |
| A6 | Reserved usernames (`admin`, `api`, ...). Default: none reserved in P1 | open | |
| A7 | `MyPermissions` adds `scoped` to the `PermissionSnapshot` shape. Default: as written | open (low risk) | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
