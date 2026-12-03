# Roles: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #10, #6. Suggested owner: Avuny-Bot-008 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/core/roles/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | AGENTS.md, P1-CONVENTIONS, rbac rule and skill, this SPEC, issue #10 | decisions R1 to R3 logged |
| 1 Contracts | ROLE-01 | contracts tests |
| 2 Database | ROLE-02 | seed idempotent |
| 3 Server | ROLE-03, ROLE-04 | typecheck, lint, unit |
| 4 Server tests | ROLE-05 | int green |
| 5 Web | ROLE-06 | RTL check |
| 6 Close | ROLE-07 | CI green |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| ROLE-01 | 1 | Contracts `packages/contracts/src/roles/` (role, statement, catalog entry, bodies, errors, locales incl. `actions.*` words). Registry: nothing new. | contracts tests green; test fails when an action word lacks Arabic |
| ROLE-02 | 2 | Migration `core_roles`, `core_role_permissions` (part of #6) and the idempotent seed with dry run and `--apply` using `expandSystemRole`. | Seed test: idempotent, dry run prints removals, `--apply` removes |
| ROLE-03 | 3 | Service: catalog, list, get, create, update, delete with statement validation, guard (via `assertGrantsAll`), bot restriction, in-use check, cache invalidation. | Unit tests R1 to R11 |
| ROLE-04 | 3 | Routes, error map, mount; permission catalog route. | OpenAPI prints six routes |
| ROLE-05 | 4 | Isolation and guard tests first (AC3, AC8), then route tests AC1 to AC12. | `pnpm test:int` green |
| ROLE-06 | 5 | Web: roles list, editor with three-state picker (issue #15). | Manual RTL check, screenshots |
| ROLE-07 | 6 | Close: PROGRESS, REGISTRY, PR. | Definition of done |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
