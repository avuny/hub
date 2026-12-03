# PROGRESS: Roles

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-008, see AGENTS.md section 9) |
| Issue | #10, #6 |
| Current phase | Phase 0 |
| Tasks done | 0 / 7 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **ROLE-01**: Contracts `packages/contracts/src/roles/` (role, statement, catalog entry, bodies, errors, locales incl. First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | AGENTS.md, P1-CONVENTIONS, rbac rule and skill, this SPEC, issue #10 | decisions R1 to R3 logged | [ ] |
| 1 | Contracts | ROLE-01 | contracts tests | [ ] |
| 2 | Database | ROLE-02 | seed idempotent | [ ] |
| 3 | Server | ROLE-03, ROLE-04 | typecheck, lint, unit | [ ] |
| 4 | Server tests | ROLE-05 | int green | [ ] |
| 5 | Web | ROLE-06 | RTL check | [ ] |
| 6 | Close | ROLE-07 | CI green | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| ROLE-01 | Contracts `packages/contracts/src/roles/` (role, statement, catalog entry, bodies, errors, locales incl. `actions.*` words). Registry: nothing new. | contracts tests green; test fails when an action word lacks Arabic | [ ] |
| ROLE-02 | Migration `core_roles`, `core_role_permissions` (part of #6) and the idempotent seed with dry run and `--apply` using `expandSystemRole`. | Seed test: idempotent, dry run prints removals, `--apply` removes | [ ] |
| ROLE-03 | Service: catalog, list, get, create, update, delete with statement validation, guard (via `assertGrantsAll`), bot restriction, in-use check, cache invalidation. | Unit tests R1 to R11 | [ ] |
| ROLE-04 | Routes, error map, mount; permission catalog route. | OpenAPI prints six routes | [ ] |
| ROLE-05 | Isolation and guard tests first (AC3, AC8), then route tests AC1 to AC12. | `pnpm test:int` green | [ ] |
| ROLE-06 | Web: roles list, editor with three-state picker (issue #15). | Manual RTL check, screenshots | [ ] |
| ROLE-07 | Close: PROGRESS, REGISTRY, PR. | Definition of done | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| R1 | Statement `resourceId` is `*` only in P1 (the evaluator supports specific ids, the UI and API do not offer them yet). Default: as written | open (owner; spec 4.1 allows ids) | |
| R2 | Custom role limits (200 statements, 50 char name). Default: as written | open | |
| R3 | Roles pending invites block deletion. Default: yes | open | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
