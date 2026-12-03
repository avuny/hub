# Test plan: Invites

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC1: Email invite: single-use link, expires after 7 days, accept applies the role at...` | [ ] |
| AC2 | route integration | `apps/server/src/core/invites/invites.routes.int.test.ts` > `AC2: Used, expired, revoked, declined and tampered links all return the same 404...` | [ ] |
| AC3 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC3: Username invite creates a pending in-app invite for an existing user; accept...` | [ ] |
| AC4 | route integration | `apps/server/src/core/invites/invites.routes.int.test.ts` > `AC4: Unknown username: with invite:member a clear 404 user_not_found; without it,...` | [ ] |
| AC5 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC5: Pending invites plus members count against the limit; accept does not need...` | [ ] |
| AC6 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC6: Escalation guard: cannot invite into a role you do not hold at that scope (R2,...` | [ ] |
| AC7 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC7: already_member and invite_pending conflicts (R4).` | [ ] |
| AC8 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC8: Accept is atomic: a failed step (member_name_taken, scope_unavailable,...` | [ ] |
| AC9 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC9: Concurrent double accept creates exactly one member (R9).` | [ ] |
| AC10 | route integration | `apps/server/src/core/invites/invites.routes.int.test.ts` > `AC10: The link, token and token hash never appear in API responses, activity metadata...` | [ ] |
| AC11 | route integration | `apps/server/src/core/invites/invites.routes.int.test.ts` > `AC11: Rate limits give 429 on create and accept (R13).` | [ ] |
| AC12 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC12: Removed member who is re-invited is reactivated with the same member id...` | [ ] |
| AC13 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC13: Removing the inviter revokes their pending invites (R12).` | [ ] |
| AC14 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC14: A project-scoped invite makes the person a member who sees only that project...` | [ ] |
| AC15 | route integration | `apps/server/src/core/invites/invites.routes.int.test.ts` > `AC15: Another workspace's invite id gives 404 on revoke; a user cannot see or act on...` | [ ] |
| AC16 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC16: Email send failure rolls back the invite (R5).` | [ ] |
| AC17 | unit | `apps/server/src/core/invites/invites.service.test.ts` > `AC17: Sweep marks overdue pending invites expired and they stop counting toward the...` | [ ] |

Layer is a starting point: a rule covered by a unit test with fakes may also need a route test on the real DB (rule 16). Add rows for every bug found during the build (regression test).

## Definition of done checklist
- [ ] Unit tests for every service rule and state transition, citing SPEC rule ids (fakes for ports)
- [ ] Route integration test per endpoint on the real test DB: 401, 403, 404 for another tenant, 422 validation, 409 `limit_reached` where a limit applies, domain errors, happy path
- [ ] Isolation tests written before the feature code (sibling project, other tenant, scoped role)
- [ ] Activity log entry asserted for each state change
- [ ] No secret in logs or responses (tokens shown once, stored hashed)
- [ ] Registry test: en and ar text for every new permission, event, sidebar item
- [ ] Events lock updated if events were added
- [ ] Web: en and ar parity, no raw keys, RTL by eye, 360 px and 1280 px screenshots in the PR, a11y check on list and form
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int` green
- [ ] Regression test for every bug found during the build
