# Templates

Copy a template into `docs/modules/<module>/` and drop the `MODULE-` prefix.

| Template | Becomes | Purpose |
|---|---|---|
| MODULE-SPEC.md | SPEC.md | What the module must do, rules, tables, API, permissions, acceptance criteria |
| MODULE-IMPLEMENTATION-PLAN.md | IMPLEMENTATION-PLAN.md | Phases, tasks, gates |
| MODULE-PROGRESS.md | PROGRESS.md | Live status, Next action, decision log, evidence |
| MODULE-TEST-PLAN.md | TEST-PLAN.md | AC to test map and the definition of done |
| FEATURE-CHECKLIST.md | (PR description) | Small change in an existing module |
| MODULE-LAYOUT.md | (reference) | Where module code goes on server, contracts, db and web |

Lifecycle and rules: `docs/FEATURE-TRACKING.md`. Module list and status: `docs/features/REGISTRY.md`.
