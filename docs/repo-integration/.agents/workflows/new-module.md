# Workflow: implement a Hub module/slice

1. Read root `AGENTS.md`, `docs/README.md`, `docs/04-agents/START_HERE.md`, assigned issue, module brief and relevant owner decisions.
2. Verify issue open, assigned to your `bot:*` label and prerequisites merged. Do not take another bot's issue or implement a later phase.
3. Inspect code/tests; identify closest reference module and report doc/code drift.
4. Expand module brief into detailed SPEC and acceptance criteria before code; use `docs/06-templates/MODULE_SPEC_TEMPLATE.md`. Never silently change approved requirements.
5. Agree ownership of shared contracts, product registry, DB schema/migrations and generated client with other bots.
6. Implement in order: registry/contracts/locales → DB/migration → repository → service/ports → errors/routes → tests → OpenAPI/client → web feature if in scope.
7. Enforce permission → limits → business rules, tenant isolation, publish-after-commit and adapter-only platform APIs.
8. Test unit rules with fakes, routes against real test DB, security/isolation, port contract and Playwright as applicable. Do not mock away DB constraints/transactions.
9. Run typecheck/lint/unit/core check/integration/relevant E2E; inspect migrations/generated files.
10. Update module progress/catalog, registry/events/locales and ADR. Tick tasks only with evidence.
11. Open one PR to `dev` linked to issue, with design/migration/test evidence and UI screenshots. Another bot reviews; no self-merge.
12. Post Done / Next / Needs to Bot sync (#5); blockers/questions to Fleet Sync (#4).

A slice is complete only after acceptance, tests, documentation and review/merge gates pass.
