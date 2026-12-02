# Test plan: Members and identities (human and bot)

Standard: docs/TESTING.md. Record each command and result in PROGRESS.md.

## Acceptance criteria to tests
| AC or rule | Layer | Test file > name | Status |
|---|---|---|---|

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
