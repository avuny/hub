# Workflow: build a module end to end

Work in this order. Finish one module completely (code, tests, typecheck, docs) before the next.

1. Read the spec section and the issue. Open `docs/modules/<name>/` (a stub exists for every planned module; for a new one copy `docs/templates/`, drop the `MODULE-` prefix, add a row to `docs/features/REGISTRY.md`). Fill `SPEC.md` from the linked spec section and the decisions in `docs/spec/DECISIONS-SINCE-V2.0.md`; code locations are in `docs/templates/MODULE-LAYOUT.md`.
2. Registry: add the module and its actions (permissions, events, sidebar item if any) to `packages/contracts/src/product.registry.ts`, en and ar text, system roles. Update the events lock. Run contracts tests.
3. Contracts: `packages/contracts/src/<name>/` constants, errors, schemas, locales.
4. Database: tables in `packages/db/src/schema/` (core tables `core_*` only if the issue says the thing is core-shaped, otherwise `hub_*`), with `tenant_id`. `pnpm db:generate`. Commit the SQL.
5. Server: repository, service (ports, `Result`), error map, routes, `deps.ts`, mount in `src/app.ts`. Permission, limits, then business rules. Activity log entry for each state change.
6. Tests: service unit tests with fakes; route integration tests (real DB) including 401, 403, 404 for another tenant, 409 limits, and the isolation case for scoped roles.
7. OpenAPI and web client regenerate. Web feature with en and ar copy; check 360 px and 1280 px, English and Arabic. Attach screenshots to the PR.
8. `pnpm typecheck && pnpm lint && pnpm test && pnpm check:core`; start the test DB and run `pnpm test:int`.
9. Walk the checklist in `TEST-PLAN.md`. Update `PROGRESS.md`, the REGISTRY row, add an ADR if you decided something, open the PR to `dev` linking the issue.

## Copying from avuny/books

If the module copies code from books, also follow the copy rules in `.agents/rules/05-core-boundary.md`: check the books path on `dev` first, add the header to each file, add rows to `docs/decisions/0005-books-copies.md`, add the folder to `core.manifest.json`, and run `pnpm check:core`.
