# System Architecture Overview

## 1. System context

Hub is a standalone pnpm/Turborepo monorepo, separate from `avuny/books`. It contains a Hono API server, React web client and shared packages. It is shaped for later shared-core extraction after Hub P1, not before.

```mermaid
flowchart LR
 Human[Human user] --> Web[React web app]
 Bot[Coding bot] --> API[Hono REST API]
 AI[External AI client] --> MCP[MCP Streamable HTTP]
 Web --> API
 MCP --> API
 API --> Services[Application services]
 Services --> Ports[Host-independent ports]
 Services --> DB[(PostgreSQL)]
 Ports --> Node[Node adapters]
 Ports --> Workers[Workers / Durable Objects adapters]
 Node --> DB
 Workers --> DB
```

This is the intended dependency flow, not a claim that both hosts/adapters are already complete. Verify implementation status in code and GitHub.

## 2. Repository map

| Path | Responsibility | Boundary |
|---|---|---|
| `apps/server` | Hono API, services, repositories and adapter wiring | Only app importing `@avuny/hub-db` |
| `apps/web` | React 19 + Vite + TanStack Router/Query | `src/shell/` product-neutral; Hub wiring separate |
| `packages/contracts` | Zod API/event/MCP contracts, types, permission catalogue and product registry | No Node/DOM/DB |
| `packages/db` | Drizzle schema and PostgreSQL migrations | Server only |
| `packages/zod` | Central Zod instance | Import `z` from `@avuny/hub-zod` |
| `packages/utils` | `Result<T,E>` and pure utilities | No product business rules |
| `packages/logger` | Pino structured logger/redaction | No credentials/secrets in logs |
| shared config packages | TypeScript and ESLint configuration | Workspace-wide |
| `.agents/` | Rules, skills and workflows | Keep in sync with repo guide |

There is no `apps/mobile` in v1/v2.0; do not create one.

## 3. Dependency direction

```mermaid
flowchart TD
 C[packages/contracts] --> S[apps/server]
 C --> W[apps/web]
 D[packages/db] --> S
```

The web does not import server implementation. Contracts do not import server, web or DB. Core-shaped code cannot depend on Hub product folders/registry/tables.

## 4. Server module pattern

Repository owns Drizzle queries; service owns business rules, permissions, limits and ports and returns `Result<T,E>`; error map converts domain errors; closure-factory Hono routes receive injected dependencies; `deps.ts` wires implementations. Add unit tests with fakes and route integration tests against real PostgreSQL. Do not add service classes or direct DB calls in routes. Verify the current `health` module and first complete module before copying an older pattern.

## 5. Contract-first development

Request/response/error shapes, permission keys, events and MCP tool shapes are defined once in `packages/contracts`. Server routes derive OpenAPI; the web client is generated from OpenAPI. Generated files are outputs, not alternate sources of truth. Registry-backed labels exist in English and Arabic.

## 6. Frontend

React 19, Vite, TanStack Router/Query; Tailwind 4 and shadcn-style UI direction. `src/shell/` is generic and may not import Hub. Containers handle data/navigation; presentational views are pure. API access is isolated in `<module>-api.ts`. Use semantic theme tokens and verify English/Arabic RTL visually.

## 7. Runtime

Scaffold currently runs on Node. Accepted D9/ADR 0007 requires host-independent ports/adapters. Workers + Durable Objects + Neon are first candidate; Node fallback. Final host is not approved until issue #18 evidence is reviewed and Khaled updates ADR 0007.
