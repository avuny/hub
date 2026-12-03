# Invites: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #12. Suggested owner: Avuny-Bot-008 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/core/invites/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | AGENTS.md, P1-CONVENTIONS, auth SPEC, this SPEC, books invitation module, issue #12 | decisions I1 to I5 logged |
| 1 Contracts | INV-01 | contracts tests, lock updated |
| 2 Database | INV-02 | constraints tested |
| 3 Server | INV-03 to INV-05 | typecheck, lint, unit |
| 4 Server tests | INV-06 | int green |
| 5 Web | INV-07 | RTL check |
| 6 Close | INV-08 | CI green |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| INV-01 | 1 | Contracts `packages/contracts/src/invites/` (schemas, errors, locales incl. email templates). Registry: add event `invite.declined` to the `invite` module, then `UPDATE_EVENTS_LOCK=1 pnpm --filter @avuny/hub-contracts test` and commit `events.lock.json`. Add `502` to the `ErrorMap` union. | contracts tests green; lock updated |
| INV-02 | 2 | Migration `core_invitations` with checks and partial unique indexes (part of #6; add `declined` status and timestamps). | Constraint tests |
| INV-03 | 3 | Service: create (order in R2, email send inside the transaction boundary with rollback), list, revoke, `countPending`, `revokePendingCreatedBy`, expire job. | Unit tests R1 to R5, R10 to R13 |
| INV-04 | 3 | Accept flows: link accept (account creation, session creation shared with auth) and username accept, decline; row lock for single use. | Unit tests R6 to R9, R14 |
| INV-05 | 3 | Routes, error map, mount; rate limits. | OpenAPI prints seven routes |
| INV-06 | 4 | Isolation tests first (AC15), then route tests AC1 to AC17 including concurrent accept. | `pnpm test:int` green |
| INV-07 | 5 | Web: invite dialog, pending list, landing page, invitee inbox (issues #14, #15). | Manual RTL check |
| INV-08 | 6 | Close: PROGRESS, REGISTRY, ADR 0005 (books invitation copy with commit), PR (Closes #12). | Definition of done |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
