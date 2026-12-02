# Feature tracking and documentation

Goal: any bot can create, resume, refactor or audit a module from files alone, and Khaled can see status at a glance. Pattern taken from avuny/books (`docs/FEATURE-TRACKING.md`, `docs/templates/`).

## Source of truth per question

| Question | Where |
|---|---|
| What must this module do? | `docs/modules/<name>/SPEC.md` (versioned; changes only through a recorded deviation) |
| What is done, what is next? | `docs/modules/<name>/PROGRESS.md` (Next action, tasks, gates, decisions, evidence) |
| How is it tested? | `docs/modules/<name>/TEST-PLAN.md` |
| Order and tasks of the build | `docs/modules/<name>/IMPLEMENTATION-PLAN.md` |
| Status of everything | `docs/features/REGISTRY.md` |
| Why was it decided? | PROGRESS decision log; cross-module in `docs/decisions/NNNN-title.md` |
| Who works on what now? | GitHub issues and the Bot sync issue (#5) |
| What did the owner decide after the spec? | `docs/spec/DECISIONS-SINCE-V2.0.md` |

## Lifecycle
1. **Propose**: stubs already exist for every planned module. Fill SPEC from the Hub spec section it links. Registry row `proposed`.
2. **Plan**: fill IMPLEMENTATION-PLAN and TEST-PLAN. Status `planned`.
3. **Build**: follow `.agents/workflows/new-module.md`. Status `in-progress`. One commit per task or small group.
4. **Gate**: a phase ends only when every gate item is ticked with evidence (command and result) in the Verification log.
5. **Ship**: all gates green, integration tests merged, en and ar complete, registry row `done`.
6. **Change later**: SPEC first (version line and a deviation entry), then PROGRESS, then code.

## Rules for bots
- Read AGENTS.md, then the module SPEC and PROGRESS. Continue at Next action.
- Never tick a task without evidence. Never silently change SPEC.
- Update PROGRESS counts, status board and Next action in the same commit as the work.
- Never edit another module's tables or services directly: use its service or add a task in its PROGRESS.
- Open questions go in the decision log as `open` with a recommended default. Do not block on them unless the SPEC says so. Owner questions go to Fleet Sync (#4).
- User-facing text only through the registry and locales (en and ar).
- Do not build ahead of the phase on the issue board.
