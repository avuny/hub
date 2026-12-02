---
name: api-integration-tests
description: Route integration tests on the real test database
---

# Route integration tests

File name `*.int.test.ts` next to the module. Run with `pnpm test:db:up` then `pnpm test:int`. See `apps/server/src/core/db.int.test.ts` for connecting, migrating and building the app.

- One fresh tenant per test (create it through the API or a test helper), so tests do not depend on each other.
- Call the app with `app.request(...)`; no network port.
- Cover: success, 401, 403 (missing permission), 404 (other tenant), 409 (limit and conflict), validation errors, and the activity log row.
- Never point tests at a dev, shared or production database. The test database has fixed credentials and listens on loopback only.
