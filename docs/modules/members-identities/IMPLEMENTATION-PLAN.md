# Members and identities: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #6, #10. Suggested owner: Avuny-Bot-008 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/core/members/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | AGENTS.md, P1-CONVENTIONS, this SPEC, issues #6 and #10 | decisions M1 to M5 logged |
| 1 Contracts | MEM-01 | contracts tests |
| 2 Database | MEM-02 | migration applies |
| 3 Server | MEM-03, MEM-04 | typecheck, lint, unit |
| 4 Server tests | MEM-05 | int green |
| 5 Web | MEM-06 | RTL check |
| 6 Close | MEM-07 | CI green |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| MEM-01 | 1 | Contracts `packages/contracts/src/members/` (identity schema, bot body, errors, locales). | contracts tests green |
| MEM-02 | 2 | Migration `core_tenant_members` with checks and unique indexes (part of #6). ADR `docs/decisions/0006-identity-model.md`: identity and member are one row (text in SPEC title and section 2) and update `docs/decisions/README.md` index. | Constraint tests: human needs user, bot not owner, unique name and user per tenant |
| MEM-03 | 3 | Service: `createOwnerMember`, `createHumanMember` (reactivation), create bot, list, remove (transactional cleanup through role-assignments, tokens, invites services), usage provider. | Unit tests R1 to R11 with fakes |
| MEM-04 | 3 | Routes `/identities` (list, create bot, delete), error map, mount. | OpenAPI prints three routes |
| MEM-05 | 4 | Route integration tests AC1 to AC10; removal test needs tokens and invites merged (stub their services with fakes until then and add the real checks in their PRs). | `pnpm test:int` green |
| MEM-06 | 5 | Web: members page, add bot dialog, remove (issue #15). | Manual RTL check |
| MEM-07 | 6 | Close: PROGRESS, REGISTRY, PR to `dev` (Closes #10 together with roles and assignments). | Definition of done |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
