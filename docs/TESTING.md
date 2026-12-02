# Testing

Layers:

| Layer | Where | Needs | Run |
|---|---|---|---|
| Unit | `*.test.ts` in every package and app | nothing | `pnpm test` |
| Route integration | `apps/server/src/**/*.int.test.ts` | the test database | `pnpm test:int` |
| Web e2e (Playwright) | `apps/web/e2e` | test database, built server and web | added in P1 with the first screens |

Test database: `apps/server/docker-compose.test.yml`, Postgres 17, data in memory, listens on 127.0.0.1 only because the credentials are fixed (`postgres:postgres`, database `avuny_hub_test`). Never point tests at a dev, shared or production database. Driver is postgres.js, so real transactions and row locks are tested.

Rules:
- Definition of done for a module: unit tests for services and pure code, route integration tests for every endpoint (success, 401, 403, 404 other tenant, 409, validation), isolation tests for scoped roles, and the activity log check.
- Isolation: every test creates its own tenant. No test depends on another.
- Permission work starts with the hierarchy and isolation tests (spec section 11).
- CI runs: typecheck, lint, unit, core boundary check, API integration tests, web build. Web e2e joins CI when it exists.
- Keep tests fast. If a suite gets slow, fix the cause (setup, seeding) instead of raising job time limits.
