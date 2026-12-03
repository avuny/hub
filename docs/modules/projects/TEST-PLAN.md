# Test plan: Projects

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | route integration | `apps/server/src/modules/projects/projects.routes.int.test.ts` > `AC1: Create up to the env limit, the next gives 409 limit_reached with limit and...` | [ ] |
| AC2 | route integration | `apps/server/src/modules/projects/projects.routes.int.test.ts` > `AC2: Duplicate key in the same workspace gives 409 project_key_taken, also for an...` | [ ] |
| AC3 | route integration | `apps/server/src/modules/projects/projects.routes.int.test.ts` > `AC3: Invalid key, name length, template, extra fields give 422 (R1, R7).` | [ ] |
| AC4 | route integration | `apps/server/src/modules/projects/projects.routes.int.test.ts` > `AC4: Sibling isolation: a role assigned at project A scope lets the member read and...` | [ ] |
| AC5 | route integration | `apps/server/src/modules/projects/projects.routes.int.test.ts` > `AC5: Other workspace's project id gives 404 for get, patch and archive (R9, spec...` | [ ] |
| AC6 | route integration | `apps/server/src/modules/projects/projects.routes.int.test.ts` > `AC6: Update archived gives 409; archive twice gives 409; archived project is...` | [ ] |
| AC7 | unit | `apps/server/src/modules/projects/projects.service.test.ts` > `AC7: template and key cannot be changed through PATCH (R2, R7).` | [ ] |
| AC8 | unit | `apps/server/src/modules/projects/projects.service.test.ts` > `AC8: Activity rows project.created, project.updated, project.archived with actor and...` | [ ] |
| AC9 | route integration | `apps/server/src/modules/projects/projects.routes.int.test.ts` > `AC9: Viewer cannot create (403), Member can create and update but not archive (403)...` | [ ] |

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
