# Workspaces: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #9. Suggested owner: Avuny-Bot-009 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/core/tenants/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | AGENTS.md, P1-CONVENTIONS, auth SPEC, this SPEC, issue #9 | decisions W1 to W4 logged |
| 1 Contracts | WS-01 | contracts tests |
| 2 Database | WS-02 | migration applies |
| 3 Server | WS-03 to WS-05 | typecheck, lint, unit |
| 4 Server tests | WS-06 | int green |
| 5 Web | WS-07 | RTL check |
| 6 Close | WS-08 | CI green |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| WS-01 | 1 | Contracts `packages/contracts/src/workspaces/` (schemas, errors, locales en and ar incl. `activity.<action>` texts for every registry event). | contracts tests green |
| WS-02 | 2 | Migration: `core_tenants` add `created_by` and `updated_at` (coordinate with #6). | Migration applies; `created_by` not null |
| WS-03 | 3 | Repository interface, Drizzle implementation (`apps/server/src/repositories/`), `limitUsage` registry, `tenant` scope resolver. | Unit tests for the resolver |
| WS-04 | 3 | Service: create (limit, tx with owner member via members service, activity), list, get, update, limits report, activity list with cursor. | Unit tests for R1 to R11 with fakes green |
| WS-05 | 3 | Routes and error map, mount in `app.ts`; update `AGENTS.md` section 6 and `.agents/skills/api-hono-routes/SKILL.md` with the reference pattern. | OpenAPI prints six routes; docs updated in the same PR |
| WS-06 | 4 | Route integration tests AC1 to AC10, isolation first (AC4, AC5). | `pnpm test:int` green |
| WS-07 | 5 | Web: switcher, create dialog with limit, settings rename, activity page (with #14 and #15), en and ar, screenshots. | Manual RTL check, screenshots in PR |
| WS-08 | 6 | Close: PROGRESS, REGISTRY row, PR to `dev` (Closes #9 together with projects). | Definition of done |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
