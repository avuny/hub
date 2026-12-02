# PROGRESS: Projects

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-009, see AGENTS.md section 9) |
| Issue | #9 |
| Current phase | Phase 0 |
| Tasks done | 0 / 7 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **PRJ-01**: Contracts `packages/contracts/src/hub/projects/` (schemas with strict update body, key pattern constant, errors, locales). First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | AGENTS.md, P1-CONVENTIONS, workspaces SPEC, this SPEC | decisions P1 to P4 logged | [ ] |
| 1 | Contracts | PRJ-01 | contracts tests | [ ] |
| 2 | Database | PRJ-02 | migration applies | [ ] |
| 3 | Server | PRJ-03, PRJ-04 | typecheck, lint, unit | [ ] |
| 4 | Server tests | PRJ-05 | int green | [ ] |
| 5 | Web | PRJ-06 | RTL check | [ ] |
| 6 | Close | PRJ-07 | CI green | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| PRJ-01 | Contracts `packages/contracts/src/hub/projects/` (schemas with strict update body, key pattern constant, errors, locales). Registry: nothing new (permissions, events, scope exist). | contracts tests green | [ ] |
| PRJ-02 | Migration `hub_projects` in `packages/db/src/schema/hub/projects.ts` (coordinate with #6 which lists it). | Migration applies; unique `(tenant_id, key)` test | [ ] |
| PRJ-03 | Repository, service (create, list with per-project read check, get, update, archive), `project` scope resolver and `projects_per_workspace` usage provider registered in `deps.ts`. | Unit tests R1 to R11 green | [ ] |
| PRJ-04 | Routes, error map, mount in `app.ts`. | OpenAPI prints five routes | [ ] |
| PRJ-05 | Isolation tests first (AC4, AC5) then route tests AC1 to AC9. | `pnpm test:int` green | [ ] |
| PRJ-06 | Web: project list, create dialog, archive, limits shown (with #14), en and ar, screenshots. | Manual RTL check | [ ] |
| PRJ-07 | Close: PROGRESS, REGISTRY row, PR (same PR as workspaces or a follow-up). | Definition of done | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| P1 | Archived projects do not count toward `projects_per_workspace`; their key stays reserved. Default: as written | open (owner; spec silent) | |
| P2 | Member system role gets `archive:project`. Default: no | open | |
| P3 | Unarchive. Default: not in P1 | open | |
| P4 | Key format (2 to 10 uppercase letters or digits, starts with a letter). Default: as written | open (matches issue #9) | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
