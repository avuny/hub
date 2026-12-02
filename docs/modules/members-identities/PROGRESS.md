# PROGRESS: Members and identities

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-008, see AGENTS.md section 9) |
| Issue | #6, #10 |
| Current phase | Phase 0 |
| Tasks done | 0 / 7 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **MEM-01**: Contracts `packages/contracts/src/members/` (identity schema, bot body, errors, locales). First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | AGENTS.md, P1-CONVENTIONS, this SPEC, issues #6 and #10 | decisions M1 to M5 logged | [ ] |
| 1 | Contracts | MEM-01 | contracts tests | [ ] |
| 2 | Database | MEM-02 | migration applies | [ ] |
| 3 | Server | MEM-03, MEM-04 | typecheck, lint, unit | [ ] |
| 4 | Server tests | MEM-05 | int green | [ ] |
| 5 | Web | MEM-06 | RTL check | [ ] |
| 6 | Close | MEM-07 | CI green | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| MEM-01 | Contracts `packages/contracts/src/members/` (identity schema, bot body, errors, locales). | contracts tests green | [ ] |
| MEM-02 | Migration `core_tenant_members` with checks and unique indexes (part of #6). ADR `docs/decisions/0006-identity-model.md`: identity and member are one row (text in SPEC title and section 2) and update `docs/decisions/README.md` index. | Constraint tests: human needs user, bot not owner, unique name and user per tenant | [ ] |
| MEM-03 | Service: `createOwnerMember`, `createHumanMember` (reactivation), create bot, list, remove (transactional cleanup through role-assignments, tokens, invites services), usage provider. | Unit tests R1 to R11 with fakes | [ ] |
| MEM-04 | Routes `/identities` (list, create bot, delete), error map, mount. | OpenAPI prints three routes | [ ] |
| MEM-05 | Route integration tests AC1 to AC10; removal test needs tokens and invites merged (stub their services with fakes until then and add the real checks in their PRs). | `pnpm test:int` green | [ ] |
| MEM-06 | Web: members page, add bot dialog, remove (issue #15). | Manual RTL check | [ ] |
| MEM-07 | Close: PROGRESS, REGISTRY, PR to `dev` (Closes #10 together with roles and assignments). | Definition of done | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| M1 | Who sees member emails. Default: self and `invite:member` holders only | open | |
| M2 | Bots count toward `HUB_MAX_MEMBERS_PER_WORKSPACE`. Default: yes | open (owner; spec silent) | |
| M3 | Bot name equals a later human's username. Default: join fails with `member_name_taken` | open; rename endpoint can follow | |
| M4 | Bot creation reuses the `member.invited` event. Default: yes (no new event) | open | |
| M5 | Ownership transfer or a second owner. Default: not in P1 | open (owner) | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
