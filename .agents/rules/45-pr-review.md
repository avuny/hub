# Rule: pull request review

- Before reviewing any PR, use `.agents/skills/pr-review/SKILL.md` and execute `.agents/workflows/review-pr.md`. Do not rely on CI status or the PR description alone.
- Review against the PR's declared base, linked issue acceptance criteria, applicable specs/ADRs, root `AGENTS.md`, and relevant rules.
- Cover all seven gates: issue/scope, docs/architecture, correctness, security/isolation, design/scope, tests/CI, and branch freshness/dependency order.
- Findings must be reproducible, severity-classified, and anchored to an exact changed file/line with impact and a requested fix/test. Do not raise speculative or duplicate blockers.
- Keep review decisions and contributor requests in GitHub PR reviews/conversations. Prefer inline comments for line-specific findings.
- Request fixes on the contributor's existing PR branch. Do not silently edit it, force-push, bypass CI, or self-merge (docs-only PRs are exempt from the no-self-merge rule, per `AGENTS.md` and `.agents/rules/40-bot-coordination.md`). Formal review limitations must be stated honestly.
- Re-review the updated commit and verify fixes before approving. Merge only when all applicable gates pass, CI is green, dependencies are satisfied, and merge authority is delegated.
