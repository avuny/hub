# PROGRESS: Invites

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-008, see AGENTS.md section 9) |
| Issue | #12 |
| Current phase | Phase 0 |
| Tasks done | 0 / 8 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **INV-01**: Contracts `packages/contracts/src/invites/` (schemas, errors, locales incl. First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | AGENTS.md, P1-CONVENTIONS, auth SPEC, this SPEC, books invitation module, issue #12 | decisions I1 to I5 logged | [ ] |
| 1 | Contracts | INV-01 | contracts tests, lock updated | [ ] |
| 2 | Database | INV-02 | constraints tested | [ ] |
| 3 | Server | INV-03 to INV-05 | typecheck, lint, unit | [ ] |
| 4 | Server tests | INV-06 | int green | [ ] |
| 5 | Web | INV-07 | RTL check | [ ] |
| 6 | Close | INV-08 | CI green | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| INV-01 | Contracts `packages/contracts/src/invites/` (schemas, errors, locales incl. email templates). Registry: add event `invite.declined` to the `invite` module, then `UPDATE_EVENTS_LOCK=1 pnpm --filter @avuny/hub-contracts test` and commit `events.lock.json`. Add `502` to the `ErrorMap` union. | contracts tests green; lock updated | [ ] |
| INV-02 | Migration `core_invitations` with checks and partial unique indexes (part of #6; add `declined` status and timestamps). | Constraint tests | [ ] |
| INV-03 | Service: create (order in R2, email send inside the transaction boundary with rollback), list, revoke, `countPending`, `revokePendingCreatedBy`, expire job. | Unit tests R1 to R5, R10 to R13 | [ ] |
| INV-04 | Accept flows: link accept (account creation, session creation shared with auth) and username accept, decline; row lock for single use. | Unit tests R6 to R9, R14 | [ ] |
| INV-05 | Routes, error map, mount; rate limits. | OpenAPI prints seven routes | [ ] |
| INV-06 | Isolation tests first (AC15), then route tests AC1 to AC17 including concurrent accept. | `pnpm test:int` green | [ ] |
| INV-07 | Web: invite dialog, pending list, landing page, invitee inbox (issues #14, #15). | Manual RTL check | [ ] |
| INV-08 | Close: PROGRESS, REGISTRY, ADR 0005 (books invitation copy with commit), PR (Closes #12). | Definition of done | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| I1 | Invite TTL 7 days (spec 4.4). Default: as written | confirmed in spec | |
| I2 | No resend endpoint: revoke and invite again. Default: as written | open | |
| I3 | Link accept signs in the email's user even when another session exists. Default: as written | open | |
| I4 | Invite email language is the inviter's locale. Default: as written | open | |
| I5 | Production email provider (see auth A3). Default: console in dev | open, blocks production only | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
