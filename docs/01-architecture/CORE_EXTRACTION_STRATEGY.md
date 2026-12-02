# Shared Core Extraction Strategy

## Goal and timing

After Hub P1 works, extract the capabilities that Hub and Avuny Books demonstrably share into versioned `avuny/core` packages. Core is a package family, not a running service. Hub is built core-shaped now; shared core is not built first.

## Approved approach

1. Keep Hub as a separate repo/product.
2. Copy and adapt Books modules now; record source commit and changes in ADR 0005.
3. Complete Hub P1 and validate the boundaries against a second product.
4. Extract only the proven common parts; publish versioned packages and migrate both products afterward.
5. Keep release cycles independent; no runtime dependency on Books.

## Candidate shared capabilities

Auth/session primitives, RBAC evaluator and role assignments, tenancy/membership, invitations, activity/audit, limits interface, locale/i18n primitives, product-registry types/validators/derivations, common Hono/Zod/logger/result helpers and potentially generic shell/UI if both products prove same needs.

## Remain in Hub

Boards, cards, chat, decisions, summaries, cursors/digests, MCP, pages, Hub-specific scopes/events/routes/registry values and Hub tables stay product modules unless later evidence and owner decision say otherwise.

## Registry seam and enforcement

`packages/contracts/src/product.registry.ts` is the only Hub registry for permission catalogue, events, sidebar, system-role defaults and limit descriptors. Core must not know Hub labels/modules. Core folders and `apps/web/src/shell/` cannot import Hub modules, registry values, product DB package or Hub-only terminology. Core uses neutral `tenant`; labels/URL segments come from product registry. `pnpm check:core` is required.

## Extraction readiness gate

Do not start until P1 gates pass, Books copy origins are recorded, a stable reference module exists, package APIs/versioning are designed, both products' compatibility/migrations are understood and Khaled approves. The old `CORE-EXTRACTION-PLAN.md` is a target vision, not permission to build every listed package now. Plans/subscriptions/billing are not Hub scope.
