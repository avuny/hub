# PROGRESS: Role assignments

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-008, see AGENTS.md section 9) |
| Issue | #10, #6, #8 |
| Current phase | Phase 0 |
| Tasks done | 0 / 7 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **ASG-01**: Contracts `packages/contracts/src/role-assignments/` (schemas, errors, locales). First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | AGENTS.md, P1-CONVENTIONS, auth SPEC R17 to R22, this SPEC | decisions G1 to G3 logged | [ ] |
| 1 | Contracts | ASG-01 | contracts tests | [ ] |
| 2 | Database | ASG-02 | constraints tested | [ ] |
| 3 | Server | ASG-03, ASG-04 | typecheck, lint, unit | [ ] |
| 4 | Server tests | ASG-05 | int green | [ ] |
| 5 | Web | ASG-06 | RTL check | [ ] |
| 6 | Close | ASG-07 | CI green | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| ASG-01 | Contracts `packages/contracts/src/role-assignments/` (schemas, errors, locales). Registry: nothing new. | contracts tests green | [ ] |
| ASG-02 | Migration `core_role_assignments` with xor check and partial unique indexes (part of #6). | Constraint tests AC9 | [ ] |
| ASG-03 | Isolation tests first (AC1 to AC4, using the permission service from #8), then service: create (scope and role checks, scopability, guard, bot restriction), delete, list, cache invalidation, helper functions for tokens, members and invites. | Unit tests R1 to R11 | [ ] |
| ASG-04 | Routes, error map, mount. | OpenAPI prints three routes | [ ] |
| ASG-05 | Route integration tests AC1 to AC12. | `pnpm test:int` green | [ ] |
| ASG-06 | Web: roles panel on member and project, assign dialog with scope explanation (issue #15). | Manual RTL check | [ ] |
| ASG-07 | Close: PROGRESS, REGISTRY, PR. | Definition of done | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| G1 | Reject roles that contain statements that can never apply at the chosen scope (`role_not_scopable`). Default: as written; if too strict, accept everything and let non-applicable statements be inert | open | |
| G2 | `assign:role` is checked at tenant scope only (no project-level role managers in P1). Default: as written | open | |
| G3 | Unassign needs no escalation guard. Default: as written | open | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
