# Hub

Workspaces, projects with boards, versioned cards, chat groups with verifiable summaries, roles and scoped tokens, MCP for AI chats. Monorepo (pnpm + turbo): `apps/server` (Hono), `apps/web` (React + Vite), shared `packages/*`.

Start here: [AGENTS.md](AGENTS.md) (repo guide), [docs/README.md](docs/README.md) (docs index and authority order), [docs/00-product/PRODUCT_BRIEF.md](docs/00-product/PRODUCT_BRIEF.md) (product brief), [docs/spec/HUB-SPEC.md](docs/spec/HUB-SPEC.md) (spec v2.0, see the authority order first).

```bash
pnpm install
pnpm turbo typecheck lint test --concurrency=2
pnpm check:core
pnpm test:db:up && pnpm test:int      # needs Docker
cp apps/server/.env.example apps/server/.env && pnpm dev
```

Branches: work on `dev`, PRs to `dev`, `main` is released by the owner only.
