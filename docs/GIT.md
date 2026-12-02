# Git

- Branches: `dev` is the working branch. `main` is released by the owner only. Create `feat/<issue>-<slug>`, `fix/...`, `docs/...`, `chore/...` from `dev`.
- One PR per issue, targeting `dev`, title is a conventional commit (`feat(projects): create and list projects`), body links the issue (`Closes #N`) and lists what changed and how it was tested. UI PRs attach screenshots.
- Commits: Conventional Commits (`feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`), subject under 72 characters, imperative, short body with 3 to 6 bullets when needed. Split unrelated changes into separate commits.
- Author: set `git config user.name "Avuny-Bot-00x"` (your number) in your clone. Do not rewrite pushed commits.
- Merge on green CI only. No self-merge (docs-only PRs exempt). See `.agents/rules/40-bot-coordination.md`.
- Never commit secrets or `.env` files.
