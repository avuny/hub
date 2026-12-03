# Test plan: Roles

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | unit | `apps/server/src/core/roles/roles.service.test.ts` > `AC1: Create a role with allow and deny statements from the catalog; a deny beats an...` | [ ] |
| AC2 | route integration | `apps/server/src/core/roles/roles.routes.int.test.ts` > `AC2: Unknown action or resource gives 422 unknown_permission; resourceId other than...` | [ ] |
| AC3 | route integration | `apps/server/src/core/roles/roles.routes.int.test.ts` > `AC3: Escalation guard: a Member (who lacks *:*) creating a role with create:role or...` | [ ] |
| AC4 | unit | `apps/server/src/core/roles/roles.service.test.ts` > `AC4: Update guard is evaluated on the full new set (R5).` | [ ] |
| AC5 | route integration | `apps/server/src/core/roles/roles.routes.int.test.ts` > `AC5: System roles: listed in every workspace, PATCH and DELETE give 409...` | [ ] |
| AC6 | route integration | `apps/server/src/core/roles/roles.routes.int.test.ts` > `AC6: Delete is refused with 409 role_in_use while assigned to a member, a token or...` | [ ] |
| AC7 | unit | `apps/server/src/core/roles/roles.service.test.ts` > `AC7: Name uniqueness is case-insensitive and also blocks system role names (R2).` | [ ] |
| AC8 | route integration | `apps/server/src/core/roles/roles.routes.int.test.ts` > `AC8: Another workspace's custom role id gives 404 (R8, spec 12.7).` | [ ] |
| AC9 | unit | `apps/server/src/core/roles/roles.service.test.ts` > `AC9: Editing a role used by a member changes that member's access on the next...` | [ ] |
| AC10 | unit | `apps/server/src/core/roles/roles.service.test.ts` > `AC10: Seed is idempotent; dry run lists removed grants; --apply removes them (R9).` | [ ] |
| AC11 | unit | `apps/server/src/core/roles/roles.service.test.ts` > `AC11: GET /permissions returns every registry permission with en and ar labels; a...` | [ ] |
| AC12 | unit | `apps/server/src/core/roles/roles.service.test.ts` > `AC12: Activity rows for create, update, delete with actor (R11, spec 12.8).` | [ ] |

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
