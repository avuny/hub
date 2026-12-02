# Tokens: implementation plan

Follows `.agents/workflows/new-module.md`. One task per commit or small group (docs/GIT.md). Each phase ends at a gate; a gate is ticked only with evidence in PROGRESS.md. Shared conventions: [P1-CONVENTIONS.md](../P1-CONVENTIONS.md). Spec: [SPEC.md](./SPEC.md).

Issue: #11. Suggested owner: Avuny-Bot-008 (AGENTS.md section 9; the live split is on Fleet Sync #4). Code location: `apps/server/src/modules/tokens/`.

| Phase | Tasks | Gate (done when) |
|---|---|---|
| 0 Read | AGENTS.md, P1-CONVENTIONS, auth SPEC, this SPEC, issue #11 | decisions T1 to T5 logged |
| 1 Contracts | TOK-01 | contracts tests |
| 2 Database | TOK-02 | constraint tested |
| 3 Server | TOK-03 to TOK-06 | typecheck, lint, unit |
| 4 Server tests | TOK-07 | int green |
| 5 Web | TOK-08 | RTL check |
| 6 Close | TOK-09 | CI green |

## Task list
Task ids are used in PROGRESS.md. Order inside a phase is free unless a task says otherwise. Write isolation tests before feature code for anything touching permissions.

| ID | Phase | Task | Done when |
|---|---|---|---|
| TOK-01 | 1 | Contracts `packages/contracts/src/hub/tokens/` (token, create body with the either-or rule, secret response, errors, locales). Registry: nothing new. | contracts tests green |
| TOK-02 | 2 | Migration `hub_tokens` (part of #6). | Constraint test: hash unique |
| TOK-03 | 3 | Secret generator (base62, rejection sampling) and hashing; unit tests incl. distribution sanity and format regex. | Unit tests R1, R2 |
| TOK-04 | 3 | Service: mint (guard, bot restriction, limit, expiry, inherit copy), list, revoke, rotate, `revokeAllForMember`; activity without secrets. | Unit tests R3 to R12, R17 |
| TOK-05 | 3 | Token `AuthStrategy`: format, hash lookup, state checks, member active, tenant match, throttled `last_used_at`, rate limit key; register in `deps.ts`; replace the stub from auth. | Unit tests R13 to R16 |
| TOK-06 | 3 | Routes, error map, `Cache-Control: no-store` on secret responses, logger redaction list, mount. | OpenAPI prints four routes |
| TOK-07 | 4 | Isolation tests first (AC5, AC8), then route tests AC1 to AC17; one test reads `hub_tokens` and asserts no secret in any column. | `pnpm test:int` green |
| TOK-08 | 5 | Web: tokens page, create dialog, one-time secret dialog, revoke, rotate (issue #15). | Manual RTL check; secret not in storage |
| TOK-09 | 6 | Close: PROGRESS, REGISTRY, PR (Closes #11). | Definition of done |

## Definition of done
Checklist in `docs/templates/MODULE-TEST-PLAN.md` and [TEST-PLAN.md](./TEST-PLAN.md), plus: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm check:core`, `pnpm test:int`. See P1-CONVENTIONS section 11.
