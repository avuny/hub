# Test plan: Workspaces

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | route integration | `apps/server/src/core/tenants/workspaces.routes.int.test.ts` > `AC1: Create workspaces up to the env limit; the next gives 409 limit_reached with...` | [ ] |
| AC2 | unit | `apps/server/src/core/tenants/workspaces.service.test.ts` > `AC2: Creating a workspace creates exactly one owner member for the creator in the...` | [ ] |
| AC3 | unit | `apps/server/src/core/tenants/workspaces.service.test.ts` > `AC3: GET /workspaces lists only the caller's workspaces; a token principal sees only...` | [ ] |
| AC4 | route integration | `apps/server/src/core/tenants/workspaces.routes.int.test.ts` > `AC4: Another workspace's id gives 404 for read, patch, limits and activity (R10,...` | [ ] |
| AC5 | unit | `apps/server/src/core/tenants/workspaces.service.test.ts` > `AC5: A member with only a project-scoped role can read the workspace (R6).` | [ ] |
| AC6 | route integration | `apps/server/src/core/tenants/workspaces.routes.int.test.ts` > `AC6: PATCH needs update:tenant: a Member gets 403, Administrator and owner succeed;...` | [ ] |
| AC7 | unit | `apps/server/src/core/tenants/workspaces.service.test.ts` > `AC7: GET /limits reports used values that match the data (create 2 projects, expect...` | [ ] |
| AC8 | route integration | `apps/server/src/core/tenants/workspaces.routes.int.test.ts` > `AC8: Activity: newest first, cursor pages do not repeat or skip rows when two rows...` | [ ] |
| AC9 | route integration | `apps/server/src/core/tenants/workspaces.routes.int.test.ts` > `AC9: A token principal calling POST /workspaces gets 403 session_required (R2).` | [ ] |
| AC10 | unit | `apps/server/src/core/tenants/workspaces.service.test.ts` > `AC10: No secrets in activity metadata (R11, spec 12.8).` | [ ] |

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
