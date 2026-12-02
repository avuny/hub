# <Module name>: module spec

| | |
|---|---|
| Version | 1.0 · YYYY-MM-DD |
| Status | proposed / approved / implemented |
| Phase | P1 / P2 / P3 / P4 |
| Issue | #N |
| Hub spec | docs/spec/HUB-SPEC.md sections X |
| Registry keys | module keys in `packages/contracts/src/product.registry.ts` |
| Core-shaped | yes (code in a `core/` folder, tables `core_*`) / no (tables `hub_*`) |
| Depends on | modules and ports |

## 0. Reading order
AGENTS.md, then this file sections 1 to 3, then the section for the current phase. Decisions in `docs/decisions/` win over the Hub spec.

## 1. Goals and non-goals
## 2. Domain model and boundaries
What this module owns and must not touch. Other modules are reached only through their exported service or port.
## 3. Lifecycle and status model
States, transitions, who may trigger each.
## 4. Business rules
Numbered R1, R2, ... Tests cite these ids.
## 5. Database
Tables (`core_*` or `hub_*`), columns, constraints, indexes. `tenant_id` on every table from the first migration. Ids, timestamps and soft-delete follow ADR 0001.
## 6. Contracts and API
Schemas in `packages/contracts/src/<module>/`. Endpoints under `/api/v1`, request and response, error codes (snake_case), permission per endpoint, limit checks, idempotency. Order in services: permission, limits, business rules.
## 7. Permissions, events and limits
Resources and actions added to the registry, default grants for system roles, activity events (never renamed once shipped), limit keys.
## 8. UI
Screens, forms, copy keys (en and ar), empty and error states, RTL notes. Write "none" for server-only modules.
## 9. Acceptance criteria
Numbered AC1, AC2, ... Each one maps to a test in TEST-PLAN.md.
## 10. Open decisions
Decision, recommended default, status (open / confirmed by Khaled with date). Do not block on an open one unless it says so.
