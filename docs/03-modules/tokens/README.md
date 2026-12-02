# Tokens — Module Brief

| Field | Value |
|---|---|
| Phase | P1 |
| Tracking | #11 |
| Source status | `proposed` in module registry; verify live code/GitHub |
| Requirements | `00-product/PRODUCT_REQUIREMENTS.md`; `02-delivery/IMPLEMENTATION_SLICES.md` |

## Purpose

Mint/list/revoke/rotate `brm_` tokens and fill token auth strategy.

## Acceptance outline

Secret once/hash only; token rights capped by member; expiry/revocation/rotation; 120 req/min limit.

## Boundaries

- Own only the domain behaviour above.
- Use contracts/registry/repositories/services/ports as defined in `01-architecture/SYSTEM_ARCHITECTURE.md`.
- Do not access another module's tables/services directly; use its exported service/port.
- Enforce tenant and permission checks in the service layer.
- Update progress, module catalog, registry/locales and relevant ADR in the same delivery PR.

## Readiness

P1/P1.5 implementation follows the linked GitHub issue as executable scope and must expand this brief into concrete acceptance/tests before coding. P2+ is planning-only until Khaled approves an issue. Do not guess open decisions.

## Working documents

The live SPEC, IMPLEMENTATION-PLAN, PROGRESS and TEST-PLAN for this module are in [`modules/tokens/`](../../modules/tokens/). Resume at "Next action" in its PROGRESS.md; this brief is the product-side summary.
