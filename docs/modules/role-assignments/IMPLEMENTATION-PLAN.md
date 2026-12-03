# Role assignments: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #10, #6, #8. Suggested owner: Avuny-Bot-008 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/core/role-assignments/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | AGENTS.md, P1-CONVENTIONS, auth SPEC R17 to R22, this SPEC | decisions G1 to G3 logged |
| 1 Contracts | ASG-01 | contracts tests |
| 2 Database | ASG-02 | constraints tested |
| 3 Server | ASG-03, ASG-04 | typecheck, lint, unit |
| 4 Server tests | ASG-05 | int green |
| 5 Web | ASG-06 | RTL check |
| 6 Close | ASG-07 | CI green |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| ASG-01 | 1 | Contracts `packages/contracts/src/role-assignments/` (schemas, errors, locales). Registry: nothing new. | contracts tests green |
| ASG-02 | 2 | Migration `core_role_assignments` with xor check and partial unique indexes (part of #6). | Constraint tests AC9 |
| ASG-03 | 3 | Isolation tests first (AC1 to AC4, using the permission service from #8), then service: create (scope and role checks, scopability, guard, bot restriction), delete, list, cache invalidation, helper functions for tokens, members and invites. | Unit tests R1 to R11 |
| ASG-04 | 3 | Routes, error map, mount. | OpenAPI prints three routes |
| ASG-05 | 4 | Route integration tests AC1 to AC12. | `pnpm test:int` green |
| ASG-06 | 5 | Web: roles panel on member and project, assign dialog with scope explanation (issue #15). | Manual RTL check |
| ASG-07 | 6 | Close: PROGRESS, REGISTRY, PR. | Definition of done |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
