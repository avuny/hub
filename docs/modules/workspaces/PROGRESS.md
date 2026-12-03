# PROGRESS: Workspaces

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-009, see AGENTS.md section 9) |
| Issue | #9 |
| Current phase | Phase 0 |
| Tasks done | 0 / 8 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **WS-01**: Contracts `packages/contracts/src/workspaces/` (schemas, errors, locales en and ar incl. First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | AGENTS.md, P1-CONVENTIONS, auth SPEC, this SPEC, issue #9 | decisions W1 to W4 logged | [ ] |
| 1 | Contracts | WS-01 | contracts tests | [ ] |
| 2 | Database | WS-02 | migration applies | [ ] |
| 3 | Server | WS-03 to WS-05 | typecheck, lint, unit | [ ] |
| 4 | Server tests | WS-06 | int green | [ ] |
| 5 | Web | WS-07 | RTL check | [ ] |
| 6 | Close | WS-08 | CI green | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| WS-01 | Contracts `packages/contracts/src/workspaces/` (schemas, errors, locales en and ar incl. `activity.<action>` texts for every registry event). | contracts tests green | [ ] |
| WS-02 | Migration: `core_tenants` add `created_by` and `updated_at` (coordinate with #6). | Migration applies; `created_by` not null | [ ] |
| WS-03 | Repository interface, Drizzle implementation (`apps/server/src/repositories/`), `limitUsage` registry, `tenant` scope resolver. | Unit tests for the resolver | [ ] |
| WS-04 | Service: create (limit, tx with owner member via members service, activity), list, get, update, limits report, activity list with cursor. | Unit tests for R1 to R11 with fakes green | [ ] |
| WS-05 | Routes and error map, mount in `app.ts`; update `AGENTS.md` section 6 and `.agents/skills/api-hono-routes/SKILL.md` with the reference pattern. | OpenAPI prints six routes; docs updated in the same PR | [ ] |
| WS-06 | Route integration tests AC1 to AC10, isolation first (AC4, AC5). | `pnpm test:int` green | [ ] |
| WS-07 | Web: switcher, create dialog with limit, settings rename, activity page (with #14 and #15), en and ar, screenshots. | Manual RTL check, screenshots in PR | [ ] |
| WS-08 | Close: PROGRESS, REGISTRY row, PR to `dev` (Closes #9 together with projects). | Definition of done | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| W1 | Delete a workspace and transfer ownership (permission `delete:tenant` exists, no endpoint in the spec). Default: no endpoint in P1 | open (owner) | |
| W2 | Limit `workspaces_per_user` counts workspaces the user created (not those they joined). Default: as written | open (matches spec 3C "create up to") | |
| W3 | Workspace read is membership only (not `read:tenant`) so scoped-only invitees work. Default: as written | open | |
| W4 | Owner member `name` equals the username at creation time. Default: as written | open | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
