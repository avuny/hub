# Roles — Module Brief

| Field | Value |
|---|---|
| Phase | P1 |
| Tracking | #10 |
| Source status | `proposed` in module registry; verify live code/GitHub |
| Requirements | `00-product/PRODUCT_REQUIREMENTS.md`; `02-delivery/IMPLEMENTATION_SLICES.md` |

## Purpose

System/custom role and allow/deny statements validated against product registry.

## Acceptance outline

System roles read-only; custom delete blocked while assigned; deny overrides allow; escalation enforced.

## Boundaries

- Own only the domain behaviour above.
- Use contracts/registry/repositories/services/ports as defined in `01-architecture/SYSTEM_ARCHITECTURE.md`.
- Do not access another module's tables/services directly; use its exported service/port.
- Enforce tenant and permission checks in the service layer.
- Update progress, module catalog, registry/locales and relevant ADR in the same delivery PR.

## Readiness

P1/P1.5 implementation follows the linked GitHub issue as executable scope and must expand this brief into concrete acceptance/tests before coding. P2+ is planning-only until Khaled approves an issue. Do not guess open decisions.

## Working documents

The live SPEC, IMPLEMENTATION-PLAN, PROGRESS and TEST-PLAN for this module are in [`modules/roles/`](../../modules/roles/). Resume at "Next action" in its PROGRESS.md; this brief is the product-side summary.
