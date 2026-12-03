# Test plan: Members and identities

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | unit | `apps/server/src/core/members/members.service.test.ts` > `AC1: Creating a workspace creates the owner member with is_owner true, kind human,...` | [ ] |
| AC2 | route integration | `apps/server/src/core/members/members.routes.int.test.ts` > `AC2: Create bot returns an identity with no roles and no tokens; unique name in the...` | [ ] |
| AC3 | route integration | `apps/server/src/core/members/members.routes.int.test.ts` > `AC3: Member limit: active plus pending invites at the limit gives 409 limit_reached...` | [ ] |
| AC4 | route integration | `apps/server/src/core/members/members.routes.int.test.ts` > `AC4: Create bot needs invite:member: Member role gets 403 (R3).` | [ ] |
| AC5 | route integration | `apps/server/src/core/members/members.routes.int.test.ts` > `AC5: Remove member deletes their assignments, revokes their tokens (next request...` | [ ] |
| AC6 | route integration | `apps/server/src/core/members/members.routes.int.test.ts` > `AC6: Removing the owner gives 409 last_owner (R6).` | [ ] |
| AC7 | route integration | `apps/server/src/core/members/members.routes.int.test.ts` > `AC7: Another workspace's member id gives 404 on delete; list never returns other...` | [ ] |
| AC8 | unit | `apps/server/src/core/members/members.service.test.ts` > `AC8: Email appears only for self and for invite:member holders (R8).` | [ ] |
| AC9 | unit | `apps/server/src/core/members/members.service.test.ts` > `AC9: Re-inviting a removed human reactivates the same member row (R2 plus invites...` | [ ] |
| AC10 | route integration | `apps/server/src/core/members/members.routes.int.test.ts` > `AC10: Table check: kind = human requires user_id, a bot cannot be owner (DB...` | [ ] |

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
