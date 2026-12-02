# 0002 Runtime and database driver

Status: proposed. Spec Q9 (Cloudflare Workers + Neon, or a Node host) is open for the owner.

Chosen for the scaffold: Hono (runs on Node and on Workers), Drizzle with **postgres.js**, which gives real transactions. Reason: role assignment, invites and summary versions need transactions (spec 3F risk 1), and books' Neon HTTP driver has none. MCP over streamable HTTP and later streaming also favor a long-lived Node host.

Consequences: the server entry (`src/index.ts`) uses `@hono/node-server`. If the owner picks Workers, add a Workers entry and a Hyperdrive connection string; services and routes do not change because they only see ports and a `Db` handle. No `deploy.yml` exists yet; add it after the hosting decision.


## Update 2 Dec 2026

Status: accepted. Khaled chose Node and Postgres, and confirmed chat must use WebSockets. That needs a long-lived server process, so the API runs on Node, not on Cloudflare Workers. See `docs/spec/DECISIONS-SINCE-V2.0.md` D8.
