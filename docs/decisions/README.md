# Decisions (ADRs)

One short file per decision, numbered. The consolidated owner-decision register (D1-D9, Q1-Q14, open items) is [../05-decisions/DECISION_REGISTER.md](../05-decisions/DECISION_REGISTER.md). A decision here wins over the spec and the core plan where they differ.

| # | Title | Status |
|---|---|---|
| 0001 | Monorepo, structure and tooling | accepted |
| 0002 | Runtime and database driver | accepted, default host superseded by 0007 |
| 0003 | One product registry, core-shaped folders | accepted |
| 0004 | Tenant naming: tenant in code, workspace in the product | accepted (derived from the owner's decision on the core plan) |
| 0007 | Host-agnostic: ports and adapters (host choice open: Workers + Durable Objects first, Node fallback) | accepted |
| 0005 | What was copied from avuny/books, and from which commit | living list |

## Deviations from the spec (v2.0) so far

1. `read:workspace`, `update:workspace`, `delete:workspace` are `read:tenant`, `update:tenant`, `delete:tenant` in permission keys (0004). API paths and UI keep "workspace".
2. Data model: the spec's `workspaceId` is `tenant_id` in columns and `tenantId` in code (0004). Identities, roles and the other core-shaped tables are named `core_*` (core plan section 6); Hub tables are `hub_*`.
3. Hosting (spec Q9): Node and Postgres, decided 2 Dec ; then host-agnostic per ADR 0007 (host still open).
