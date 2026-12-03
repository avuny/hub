# Test plan: Authentication, sessions and authorization core

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC1: Request link, verify, call /auth/me, refresh, sign out, call /auth/me again...` | [ ] |
| AC2 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC2: Used, expired, tampered and unknown links all give the same 401...` | [ ] |
| AC3 | unit | `apps/server/src/core/auth/auth.service.test.ts` > `AC3: 202 body and timing class are the same for known and unknown emails (R2).` | [ ] |
| AC4 | unit | `apps/server/src/core/auth/auth.service.test.ts` > `AC4: Reusing an old refresh token revokes the session (R10).` | [ ] |
| AC5 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC5: More than 5 requests per email per hour gives 429 (R3); the per-IP limit gives...` | [ ] |
| AC6 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC6: New email without username: 422 and the link still works with a username; taken...` | [ ] |
| AC7 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC7: No secret, link or token in logs, asserted with the logger redaction (R12).` | [ ] |
| AC8 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC8: Spec 12.4: a role assigned at project scope A grants in A and nothing in...` | [ ] |
| AC9 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC9: Deny beats allow across scopes; a member with no assignment gets 403 inside the...` | [ ] |
| AC10 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC10: Spec 12.7: a credential from workspace 1 gets 404 on workspace 2 resources, and...` | [ ] |
| AC11 | unit | `apps/server/src/core/auth/auth.service.test.ts` > `AC11: Spec 12.3: the escalation guard refuses statements the actor does not hold at...` | [ ] |
| AC12 | unit | `apps/server/src/core/auth/auth.service.test.ts` > `AC12: Cache: revoking an assignment takes effect on the next request in the same...` | [ ] |
| AC13 | unit | `apps/server/src/core/auth/auth.service.test.ts` > `AC13: A token principal never gets owner access and is capped by the owner member...` | [ ] |
| AC14 | unit | `apps/server/src/core/auth/auth.service.test.ts` > `AC14: A route with an unknown permission key throws at startup (R23).` | [ ] |
| AC15 | unit | `apps/server/src/core/auth/auth.service.test.ts` > `AC15: Activity rows are written with the actor; an unknown event name is rejected...` | [ ] |
| AC16 | route integration | `apps/server/src/core/auth/auth.routes.int.test.ts` > `AC16: Bot restriction: assigning *:* or create:role to a bot as a non-owner gives 403...` | [ ] |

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
