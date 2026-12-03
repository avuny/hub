# PROGRESS: Tokens

| | |
|---|---|
| Spec | [SPEC.md](./SPEC.md) v1.0 |
| Last updated | 2026-12-03 |
| Owner | unassigned (suggested Avuny-Bot-008, see AGENTS.md section 9) |
| Issue | #11 |
| Current phase | Phase 0 |
| Tasks done | 0 / 9 |
| Gates passed | 0 / 7 |

## Resume protocol
1) Read AGENTS.md, P1-CONVENTIONS, SPEC sections 0 to 4 and the current phase. 2) Read this file. 3) Continue at Next action.
Tick a task only when its "done when" is true and the command and result are in the Verification log. Update counts, status board and Next action in the same commit as the work. Never silently edit SPEC; log a deviation.
Legend: `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` not applicable (say why)

## Next action
> **TOK-01**: Contracts `packages/contracts/src/hub/tokens/` (token, create body with the either-or rule, secret response, errors, locales). First check the "Depends on" modules in SPEC are merged to `dev`; if not, post on Fleet Sync (#4) and work on something unblocked.

## Status board
| Phase | Title | Tasks | Gate | Status |
|---|---|---|---|---|
| 0 | Read | AGENTS.md, P1-CONVENTIONS, auth SPEC, this SPEC, issue #11 | decisions T1 to T5 logged | [ ] |
| 1 | Contracts | TOK-01 | contracts tests | [ ] |
| 2 | Database | TOK-02 | constraint tested | [ ] |
| 3 | Server | TOK-03 to TOK-06 | typecheck, lint, unit | [ ] |
| 4 | Server tests | TOK-07 | int green | [ ] |
| 5 | Web | TOK-08 | RTL check | [ ] |
| 6 | Close | TOK-09 | CI green | [ ] |

## Tasks
| ID | Task | Done when | Status |
|---|---|---|---|
| TOK-01 | Contracts `packages/contracts/src/hub/tokens/` (token, create body with the either-or rule, secret response, errors, locales). Registry: nothing new. | contracts tests green | [ ] |
| TOK-02 | Migration `hub_tokens` (part of #6). | Constraint test: hash unique | [ ] |
| TOK-03 | Secret generator (base62, rejection sampling) and hashing; unit tests incl. distribution sanity and format regex. | Unit tests R1, R2 | [ ] |
| TOK-04 | Service: mint (guard, bot restriction, limit, expiry, inherit copy), list, revoke, rotate, `revokeAllForMember`; activity without secrets. | Unit tests R3 to R12, R17 | [ ] |
| TOK-05 | Token `AuthStrategy`: format, hash lookup, state checks, member active, tenant match, throttled `last_used_at`, rate limit key; register in `deps.ts`; replace the stub from auth. | Unit tests R13 to R16 | [ ] |
| TOK-06 | Routes, error map, `Cache-Control: no-store` on secret responses, logger redaction list, mount. | OpenAPI prints four routes | [ ] |
| TOK-07 | Isolation tests first (AC5, AC8), then route tests AC1 to AC17; one test reads `hub_tokens` and asserts no secret in any column. | `pnpm test:int` green | [ ] |
| TOK-08 | Web: tokens page, create dialog, one-time secret dialog, revoke, rotate (issue #15). | Manual RTL check; secret not in storage | [ ] |
| TOK-09 | Close: PROGRESS, REGISTRY, PR (Closes #11). | Definition of done | [ ] |

## Decision log
Defaults below are applied until the owner answers. Do not block on them. Owner questions go to Fleet Sync (#4).
| ID | Decision (default applied) | Status | Owner response and date |
|---|---|---|---|
| T1 | A token can be minted only for oneself or a bot of the workspace. Default: as written | open (owner) | |
| T2 | No maximum token lifetime in P1. Default: as written | open | |
| T3 | Members can revoke and rotate their own tokens without `manage:token` (spec says `manage:token` covers "others'" tokens). Default: as written | open | |
| T4 | Rotate reuses the row and id; "inherit" copies assignments at mint time. Default: as written | open (avoids schema additions to issue #6) | |
| T5 | Tokens may mint tokens or roles if they hold the permission (spec section 11 says admin actions need a session; the bot-restriction bullet and issue #11 imply tokens can). Default: permission-based, bots lack it by default | open (owner) | |

## Deviations
(none)

## Verification log
| Date | Task | Command | Result |
|---|---|---|---|
