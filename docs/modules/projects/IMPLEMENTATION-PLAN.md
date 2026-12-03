# Projects: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #9. Suggested owner: Avuny-Bot-009 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/modules/projects/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | AGENTS.md, P1-CONVENTIONS, workspaces SPEC, this SPEC | decisions P1 to P4 logged |
| 1 Contracts | PRJ-01 | contracts tests |
| 2 Database | PRJ-02 | migration applies |
| 3 Server | PRJ-03, PRJ-04 | typecheck, lint, unit |
| 4 Server tests | PRJ-05 | int green |
| 5 Web | PRJ-06 | RTL check |
| 6 Close | PRJ-07 | CI green |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| PRJ-01 | 1 | Contracts `packages/contracts/src/hub/projects/` (schemas with strict update body, key pattern constant, errors, locales). Registry: nothing new (permissions, events, scope exist). | contracts tests green |
| PRJ-02 | 2 | Migration `hub_projects` in `packages/db/src/schema/hub/projects.ts` (coordinate with #6 which lists it). | Migration applies; unique `(tenant_id, key)` test |
| PRJ-03 | 3 | Repository, service (create, list with per-project read check, get, update, archive), `project` scope resolver and `projects_per_workspace` usage provider registered in `deps.ts`. | Unit tests R1 to R11 green |
| PRJ-04 | 3 | Routes, error map, mount in `app.ts`. | OpenAPI prints five routes |
| PRJ-05 | 4 | Isolation tests first (AC4, AC5) then route tests AC1 to AC9. | `pnpm test:int` green |
| PRJ-06 | 5 | Web: project list, create dialog, archive, limits shown (with #14), en and ar, screenshots. | Manual RTL check |
| PRJ-07 | 6 | Close: PROGRESS, REGISTRY row, PR (same PR as workspaces or a follow-up). | Definition of done |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
