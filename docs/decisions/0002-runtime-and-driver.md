# 0002 Runtime and database driver

Status: proposed. Spec Q9 (Cloudflare Workers + Neon, or a Node host) is open for the owner.

Chosen for the scaffold: Hono (runs on Node and on Workers), Drizzle with **postgres.js**, which gives real transactions. Reason: role assignment, invites and summary versions need transactions (spec 3F risk 1), and books' Neon HTTP driver has none. MCP over streamable HTTP and later streaming also favor a long-lived Node host.

Consequences: the server entry (`src/index.ts`) uses `@hono/node-server`. If the owner picks Workers, add a Workers entry and a Hyperdrive connection string; services and routes do not change because they only see ports and a `Db` handle. No `deploy.yml` exists yet; add it after the hosting decision.


## Update 2 Dec 2026

Status: accepted as the current scaffold runtime (Node, Postgres). Khaled confirmed chat must use WebSockets (D8). Later the same day he asked for a host-agnostic design: see ADR 0007. Node is now the fallback host, Cloudflare Workers plus Durable Objects is tried first, and the final choice waits for the spike. Nothing in 0002 may be used to justify importing Node APIs outside adapters.
