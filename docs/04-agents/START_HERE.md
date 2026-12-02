# Start Here — AI Coding Agents

Cold-start entry point for every `Avuny-Bot-00x` or other coding agent.

## Mandatory read order

1. Root `AGENTS.md` in full.
2. `docs/README.md` and this file.
3. Assigned GitHub issue: full body, comments and labels.
4. Relevant `.agents/` rules/skills.
5. `docs/02-delivery/IMPLEMENTATION_SLICES.md` and `docs/03-modules/<module>/README.md`.
6. Accepted decision register and relevant architecture reference.
7. Existing code/tests for the closest completed module.

Do not rely on chat transcript or memory from a previous agent. Docs, issue and code form the handoff.

## Claim and scope

- Work only on an issue with your exact `bot:*` assignment label. Shared account assignee field is not the ownership mechanism.
- Exactly one bot owns an issue at a time.
- Confirm issue open, label is yours and prerequisites are merged.
- If issue is not yours, do not edit its branch/files; leave concise note and choose an unblocked task.
- Do not implement a later phase because docs exist.

## Understand before coding

Identify the user outcome, requirement/acceptance IDs, accepted decisions, files/packages likely to change, dependencies and cross-bot conflicts, tests/commands, and any ambiguity affecting architecture/security. Inspect current implementation; docs can lag code. Report drift rather than silently choosing.

## Work discipline

- One issue → one branch → one focused PR to `dev`.
- Avoid unrelated module or convention changes.
- Coordinate shared contracts, registry, DB migrations and generated outputs with the other lane.
- Use conventional commits and `Avuny-Bot-00x` author name.
- Run focused tests while iterating and full gates before PR.
- No self-merge. Another bot reviews; owner controls releases `dev` → `main`.

## End-of-session handoff

Update issue/PR and Bot sync (#5): **Done**, **Next**, **Needs**, test commands/results, docs/status changed, deviations/ADRs. Do not tick work without evidence or invent test results.
