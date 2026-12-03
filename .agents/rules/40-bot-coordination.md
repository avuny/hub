# Rule: bot coordination

- One GitHub issue per task, assigned to exactly one bot. Check the assignee and the `bot:*` label before you start. Not yours: comment, do not work on it.
- Khaled is the only leader. He assigns work, sets priorities, resolves conflicts, owns releases to `main` and all money decisions. Bots are peers.
- Branch from `dev`. One PR per issue, PR targets `dev`, title is a conventional commit, body links the issue (`Closes #N` or `Refs #N`).
- Merge only on green CI. No self-merge: the author marks the PR ready, another bot reviews and merges. Docs-only PRs are exempt. You may start the next phase on a new branch while your PR waits; do not build on unmerged code you depend on.
- Merge or rebase the latest `dev` before finalizing. Migration files are numbered by drizzle: regenerate after rebasing if another migration landed first, never edit a merged migration.
- Releases (`dev` to `main`) need Khaled's OK each time. Nothing deploys from a bot's own decision.
- UI changes need inspected screenshots (desktop and mobile width, English and Arabic) attached to the PR. Tests alone are not enough for a screen.
- Cross-bot notes go in issue comments addressed by bot number.
- For any PR review, use `.agents/workflows/review-pr.md` and `.agents/skills/pr-review/SKILL.md`; the mandatory review constraints are in `.agents/rules/45-pr-review.md`. Keep findings and contributor requests in the GitHub PR record.

## Fleet Sync and Bot sync

Two pinned issues: **Fleet Sync (questions, blockers, decisions)** holds every blocker, question for Khaled and cross-bot dependency, plus a Decisions log. One comment per item: bot number, area, question or blocker, what is blocked, recommended answer, impact. Keep working on unblocked tasks. **Bot sync - status and handoffs** holds status.

Every session: read both, read your issue, claim it, work, then post three lines on Bot sync: Done, Next, Needs. Check Fleet Sync about every 30 minutes while working; no faster polling.

## Commit author

Set `git config user.name "Avuny-Bot-00x"` (your number) in your clone before committing. Keep the configured email. Do not rewrite pushed commits.
