# Test plan: Tokens

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md. Test files sit beside the code (path convention in P1-CONVENTIONS section 2); names cite the AC id so a failing test points at the SPEC.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|
| AC1 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC1: Spec 12.5: mint with own assignments; the secret is returned once; a DB read of...` | [ ] |
| AC2 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC2: Authenticate with the token: attribution is the token's member; a malformed or...` | [ ] |
| AC3 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC3: Revoke gives 401 on the next request; the token's assignments are gone (R11).` | [ ] |
| AC4 | unit | `apps/server/src/modules/tokens/tokens.service.test.ts` > `AC4: Owner member loses a permission, or is removed: the token loses it on the next...` | [ ] |
| AC5 | unit | `apps/server/src/modules/tokens/tokens.service.test.ts` > `AC5: A token never gets owner access even if its member is the owner (R7).` | [ ] |
| AC6 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC6: A token (or member) cannot mint a stronger token: escalation gives 403 (R5).` | [ ] |
| AC7 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC7: Bot owner with manage:token or create:role in the roles: only an owner can...` | [ ] |
| AC8 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC8: Token from workspace 1 on a workspace 2 path gives 404 (R13, spec 12.7).` | [ ] |
| AC9 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC9: Expired token gives 401; expiresAt in the past on create gives 422 (R9, R13).` | [ ] |
| AC10 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC10: Rotate: the old secret gives 401 immediately, the new one works, assignments...` | [ ] |
| AC11 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC11: Rate limit: the 121st request in a minute gives 429 with Retry-After (R15).` | [ ] |
| AC12 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC12: tokens_per_identity limit gives 409 limit_reached and revoked tokens do not...` | [ ] |
| AC13 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC13: Listing: a member sees only their own tokens without manage:token; with it,...` | [ ] |
| AC14 | unit | `apps/server/src/modules/tokens/tokens.service.test.ts` > `AC14: last_used_at is set on use and not rewritten more than once a minute (R14).` | [ ] |
| AC15 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC15: Token principal calling POST /workspaces gets 403 session_required (R16).` | [ ] |
| AC16 | route integration | `apps/server/src/modules/tokens/tokens.routes.int.test.ts` > `AC16: Minting for another human gives 422 cannot_mint_for_human; inheritMemberRoles...` | [ ] |
| AC17 | unit | `apps/server/src/modules/tokens/tokens.service.test.ts` > `AC17: Activity rows without secret or hash (R17, spec 12.8).` | [ ] |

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
