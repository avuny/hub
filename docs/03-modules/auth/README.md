# Auth — Module Brief

| Field | Value |
|---|---|
| Phase | P1 |
| Tracking | #7, #8 |
| Source status | `proposed` in module registry; verify live code/GitHub |
| Requirements | `00-product/PRODUCT_REQUIREMENTS.md`; `02-delivery/IMPLEMENTATION_SLICES.md` |

## Purpose

Human magic-link sign-in/session lifecycle and unified session/token authenticate.

## Acceptance outline

15-min one-time link, anti-enumeration, rate limits, refresh hash/reuse detection; no password or GitHub OAuth P1.

## Boundaries

- Own only the domain behaviour above.
- Use contracts/registry/repositories/services/ports as defined in `01-architecture/SYSTEM_ARCHITECTURE.md`.
- Do not access another module's tables/services directly; use its exported service/port.
- Enforce tenant and permission checks in the service layer.
- Update progress, module catalog, registry/locales and relevant ADR in the same delivery PR.

## Readiness

P1/P1.5 implementation follows the linked GitHub issue as executable scope and must expand this brief into concrete acceptance/tests before coding. P2+ is planning-only until Khaled approves an issue. Do not guess open decisions.

## Working documents

The live SPEC, IMPLEMENTATION-PLAN, PROGRESS and TEST-PLAN for this module are in [`modules/auth/`](../../modules/auth/). Resume at "Next action" in its PROGRESS.md; this brief is the product-side summary.
