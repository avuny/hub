# Agent Execution Workflow

## Stage 0 — Verify

1. Read root guide and docs start path.
2. Confirm issue assigned to this bot and prerequisites merged.
3. Read product requirements, module brief, accepted decisions and test plan.
4. Inspect code/tests and identify reference module.
5. Coordinate shared-file ownership with other bot lane.

**Gate:** no code until outcome, scope, dependencies and acceptance are understood.

## Stage 1 — Plan

Write a short plan with proposed files/packages; contracts/registry/events/locales; DB/migration; service/ports/API/UI; negative/security cases; tests/commands; docs updates. For ambiguity, use accepted decision or explicit issue default. If ambiguity changes data model, security, API compatibility, scope or host architecture, raise it on Fleet Sync (#4) and avoid irreversible guesses.

## Stage 2 — Implement in dependency order

1. Confirm module spec and acceptance.
2. Registry/contracts/locales.
3. DB schema and migration if required; review SQL.
4. Repository and service with explicit transactions/ports.
5. Error map, route factory and route mount.
6. Unit/integration tests.
7. OpenAPI/web client generation.
8. Web feature and en/ar copy if in scope.
9. Update module status/catalog/registry/ADR/issue.

Mark irrelevant steps not applicable; do not add empty layers.

## Stage 3 — Verify

Run focused tests after each layer. Before PR run applicable root checks and real DB integration. UI: run Playwright and inspect both locales/widths. Test isolation/failure paths, not only happy path.

## Stage 4 — PR

One issue per PR to `dev`; conventional commit title; body links issue (`Closes #N`/`Refs #N`), explains design, migration, risks and tests. Include UI screenshots. No self-merge; green CI required.

## Stage 5 — Close/handoff

Update progress and registry row in same commit. Tick only with evidence; update Next action/open decisions; add ADR for structural/product decision; post Done/Next/Needs to Bot sync (#5).

## Multi-agent coordination

Server/web can parallelize only with agreed dependencies and file ownership. Shared contracts/registry, DB migrations and generated API client are hotspots. Do not build on unmerged code you depend on. Use Fleet Sync (#4) for blockers; check about every 30 minutes, not continuously.
