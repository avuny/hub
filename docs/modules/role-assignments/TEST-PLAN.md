# Test plan: Role assignments

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | route integration | `apps/server/src/core/role-assignments/role-assignments.routes.int.test.ts` > `AC1: Spec 12.4: with projects A and B, a member whose only assignment is Member at...` | [ ] |
| AC2 | unit | `apps/server/src/core/role-assignments/role-assignments.service.test.ts` > `AC2: Workspace scope assignment applies to both projects; deny in a project-scope...` | [ ] |
| AC3 | route integration | `apps/server/src/core/role-assignments/role-assignments.routes.int.test.ts` > `AC3: Escalation: an actor holding assign:role plus read:project only cannot assign a...` | [ ] |
| AC4 | unit | `apps/server/src/core/role-assignments/role-assignments.service.test.ts` > `AC4: Scope-aware guard: an actor holding update:project only at project A cannot...` | [ ] |
| AC5 | route integration | `apps/server/src/core/role-assignments/role-assignments.routes.int.test.ts` > `AC5: Bot restriction: assigning *:*, or a role containing create:role, to a bot as...` | [ ] |
| AC6 | route integration | `apps/server/src/core/role-assignments/role-assignments.routes.int.test.ts` > `AC6: Unknown project id, project of another workspace, and chat_group in P1 give 404...` | [ ] |
| AC7 | route integration | `apps/server/src/core/role-assignments/role-assignments.routes.int.test.ts` > `AC7: Duplicate assignment gives 409; member or role from another workspace gives 404...` | [ ] |
| AC8 | unit | `apps/server/src/core/role-assignments/role-assignments.service.test.ts` > `AC8: After unassign the member's next request is denied (cache invalidated) (R8).` | [ ] |
| AC9 | route integration | `apps/server/src/core/role-assignments/role-assignments.routes.int.test.ts` > `AC9: DB constraint: an assignment with both or neither of member_id and token_id is...` | [ ] |
| AC10 | route integration | `apps/server/src/core/role-assignments/role-assignments.routes.int.test.ts` > `AC10: A role that cannot apply at project scope gives 422 role_not_scopable (R3).` | [ ] |
| AC11 | unit | `apps/server/src/core/role-assignments/role-assignments.service.test.ts` > `AC11: Activity rows role.assigned and role.unassigned with actor and ids (R8, spec...` | [ ] |
| AC12 | unit | `apps/server/src/core/role-assignments/role-assignments.service.test.ts` > `AC12: Deleting a member or revoking a token removes their assignments (R6 via members...` | [ ] |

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
