# Members and identities (human and bot): implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | Read AGENTS.md, SPEC, issue; check existing code before writing | Open decisions logged with defaults |
| 1 Registry and contracts | Registry entries (en and ar), events lock, contracts schemas and errors | `pnpm --filter @avuny/hub-contracts test` green |
| 2 Database | Tables with `tenant_id`, `pnpm db:generate`, SQL committed | Migration applies on the test DB |
| 3 Server | Repository, service (`Result`), error map, routes, mount in `app.ts`, activity entries | typecheck, lint, unit green |
| 4 Server tests | Unit with fakes; route integration: 401, 403, 404 other tenant, 409 limits, isolation | `pnpm test:int` green |
| 5 Web (skip if server-only) | OpenAPI and client regenerate, screens, en and ar, 360 px and 1280 px, screenshots in PR | Manual RTL check done |
| 6 Close | PROGRESS, registry row in docs/features/REGISTRY.md, ADR if a decision was made, PR to `dev` | CI green, definition of done below |

## Task list
Spec: [SPEC.md](./SPEC.md). Code goes where `docs/templates/MODULE-LAYOUT.md` says.

Fill in with ids `<MOD>-01` ... and a "done when" for each.

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`.
