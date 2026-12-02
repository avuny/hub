# avuny/core extraction plan

Audience: a code agent (Avuny-Bot-00x). Self-contained. Read once, then work phase by phase.
Status: plan only. Nothing here is built. Owner of decisions: Khaled.
Revision: v1.1 (Dec 2, 2026). Adds section 12 (shared UI shell and shared admin app), approved by Khaled Dec 2. Section 12 wins over sections 4 to 8 where they differ.
Grounded in: github.com/avuny/books (branch dev, v0.6.2, read Dec 2, 2026) and the hub spec v2.0 reuse section (section 3F). The hub spec file was not available when this was written, so hub facts below come from the decisions Khaled made in chat, not from the file. Check them against the spec.

## 1. Goal

Every new SaaS should start with the same tested core (users, auth, roles, permissions, tenancy, invitations, plans, subscriptions, limits, audit, i18n, UI shell). Only data changes per product: permission keys, roles, events, sidebar, plans, limits. No copy and paste of core code between products.

Khaled's words: the core modules stay the same, and only the data and types change (permission keys, events, sidebar), supplied by the registry file in contracts.

## 2. Decision already made (do not reopen)

- Shared core as a monorepo that publishes versioned packages. Products install them and pass one registry file. Core validates it at startup.
- NOT a separate running core service. Packages only.
- Timing: build hub with the same module boundaries and a registry file from day one, copying from books. After hub P1 works, extract what both share into core and move both products onto it. Extracting from one product alone guesses the wrong seams.

## 3. What books looks like today (facts to build on)

Monorepo: pnpm workspaces (apps/*, packages/*) + turbo. Version 0.6.2, all packages private, version 0.0.0, linked with workspace:*.

Apps: server (Hono, Drizzle), web (Vite, shadcn), landing, platform-server, platform-web (SaaS admin apps).
Packages: contracts, db, entitlements, hono, i18n, logger, ui, utils, zod, eslint-config, typescript-config.

Server modules live in apps/server/src/api/modules/<name>/ with files like <name>.permissions.ts, hono-routes/, repository, service, types. party is the reference module. Web features live in apps/web/src/features/<name>-module/.

The registry already exists: packages/contracts/src/modules/registry.ts. Its header says it is THE registry. From it are derived:
- permissions: role/permission-catalog.ts (PERMISSION_CATALOG, PermissionKey)
- activity log actions: activity-log/constants.ts
- sidebar: sidebar/constants.ts (SIDEBAR_TREE)
Shape: SIDEBAR_GROUPS, ActionSpec {permission?, event?}, SidebarSpec {group, label{en,ar}, icon, path, requiresModuleEnabled?}, ModuleSpec {product, actions, sidebar?, scopable?}. LOCALES = en, ar. The seed makes the database match the registry; permissions and sidebar are stored as plain text, so no migration is needed for registry changes. Removing or renaming a module or action deletes its grants from every role at the next seed. Audit rows keep old action strings, so shipped event names are never removed or renamed.

RBAC: apps/server/src/api/modules/role/role.permissions.ts. createPermissionResolver(deps) with a repository and a Cache; membership read fresh every time, role statements cached 60s and invalidated on role changes. Evaluator pieces (canAccess, parsePermissionKey, EffectivePermissions, PermissionStatement) are in contracts.

DB: packages/db/src/schema/<area>/ with areas user (users, sessions, otps, user-identifiers, audit-events), organization (organizations, geo), access-control (role), platform (admins, roles, sessions, invites, audit-events), sidebar, activity-log, plus the business areas (sales, purchasing, inventory, accounting, warehouse, party, item). Drizzle. Seed in packages/db/seed (permissions.seed.ts and others).

Config: many env vars, listed in turbo.json globalPassThroughEnv: ACCESS_TOKEN_*, REFRESH_TOKEN_TTL, SESSION_ABSOLUTE_TTL, OTP_*, SIGNIN_*, COOKIE_*, CORS_ORIGINS, EMAIL_*, STORAGE_*, AUDIT_*. Core must own the schema for its own env vars.

Known coupling to remove: registry.ts today mixes core things (users group, role, organization-user) with books things (sales, crm, hr, purchases, inventory, accounting groups, product module keys). The `product: ProductModuleKey` field and `requiresModuleEnabled` are books/platform concepts. Core must not import any of that.

Terminology gap: books says organization / organization-user. Hub says workspace. Core uses a neutral term in code (tenant) and lets each product label it. Decide this in phase 0, see open questions.

## 4. Module list

### Moves to core (shared by books and hub)
| Core package | Contents | Source in books |
|---|---|---|
| @avuny/core-auth | sign-up/in, JWT access + refresh, sessions, refresh hash storage, OTP, signin throttling, cookies, password hashing | server auth/otp modules, db user/*, env vars above |
| @avuny/core-rbac | permission key parser, canAccess evaluator (allow/deny, wildcards, deny wins, grants-all escalation guard), resolver with Cache port, role + assignment service and routes, system role seeding | role module, contracts role/*, db access-control |
| @avuny/core-tenancy | tenant (org/workspace) and membership, owner/managed types, active flag, context middleware | organization, organization-user |
| @avuny/core-invitations | invite by email, token, accept flow (username invite added for hub) | organization-invitation |
| @avuny/core-plans | plans, subscriptions, entitlements, feature gate, Limits port | packages/entitlements, SaaS plan/subscription code. Note: SaaS plan, subscription, payment, billing, feature-gate are only "planned" in books (REGISTRY.md). Extract only what exists; build the rest in core directly. |
| @avuny/core-audit | append-only activity log + audit events, retention, HMAC | activity-log, audit |
| @avuny/core-i18n | locale list, localized type, message loading, RTL | packages/i18n, contracts locales |
| @avuny/core-registry | registry types, define-registry helper, validator, derivations (permission catalog, event list, sidebar tree, seed plan) | contracts/modules/registry.ts and the three derived files |
| @avuny/core-server-kit | Hono helpers, error shapes, logger, zod helpers, module pattern | packages/hono, logger, zod, utils |
| @avuny/core-ui | app shell, sidebar renderer, tenant switcher, roles, invitation, auth, settings and billing screens, shadcn base (see section 12) | packages/ui (blocks/app-sidebar, form, data-table, modal, multi-step), apps/web features |
| @avuny/core-platform-admin-web and @avuny/core-platform-admin-server | shared platform admin app (see section 12) | apps/platform-web, apps/platform-server |
| config presets | eslint-config, typescript-config | existing packages |

### Stays in each product
Domain modules (books: party, item, inventory, sales, purchasing, accounting, warehouse, crm, hr, dashboard, import-export; hub: workspaces, projects, boards, cards, chat, summaries, pages, MCP). Product permission keys, roles, events, sidebar groups, plans and limit values, product env vars, product landing, product tables and migrations. Hub's scoped tokens and bot identities are built fresh in hub first, then promoted to core-rbac if books wants them.

## 5. The registry contract

Core exposes `defineProduct(config)`. Each product has exactly one file, `packages/contracts/src/product.registry.ts`, that default-exports the result. Core validates it at server start and in CI; any failure stops startup.

Required fields:
- `product`: key and display names (en, ar).
- `locales`: subset of core locales, plus default.
- `tenant`: { key, labels } e.g. organization or workspace; and optional `scopes` for hierarchical grants (hub: workspace > project > chat group; books: organization only).
- `modules`: map of module key to { actions: { <action>: { permission?: true, event?: string } }, sidebar?, scopable? }. Same shape as books today, minus the `product` field.
- `sidebarGroups`: ordered map with icon and localized label.
- `systemRoles`: key, localized name, list of `<action>:<module>` grants. Includes owner/admin/member defaults from core plus product ones.
- `plans`: key, localized name, limits map, feature flags.
- `limits`: key, type, default, env var name. Enforced by the core Limits port, responds 409 limit_reached.
- `events`: derived from modules, plus extra standalone events.
- `env`: product env schema merged with core env schema.

Core-owned entries (always present, product cannot remove): user, role, tenant-member, invitation, audit, plan/subscription modules with their permissions and events. Products may add roles and extra actions, not rename core keys.

Validation rules (fail at startup):
1. Keys are lowercase snake or kebab as books does now; no duplicates.
2. Every sidebar group referenced exists.
3. Every system role grant refers to an existing `<action>:<module>`.
4. Every locale string exists in all declared locales.
5. Event names are unique per module and never removed. CI compares against the committed `events.lock.json` (list of shipped event names); removing or renaming one fails CI.
6. Limit and plan keys referenced exist.
7. Core reserved keys are not shadowed.

Registry sync: `core seed` makes the database match the registry for permissions, sidebar and system roles, as books does today (plain text storage, no migration). Keep the books rule: removing or renaming an action deletes its grants, so the seed prints a dry run of removed grants and requires a flag to apply it.

## 6. Database rules

- Core owns its tables. All core tables use the prefix `core_` (users, sessions, otps, roles, role_assignments, role_permissions, tenants, tenant_members, invitations, plans, subscriptions, audit_events, activity_log, sidebar). Books today has unprefixed names; renaming is a migration (see phase 3).
- Products never alter core tables. Products reference them by foreign key only (e.g. a product table has tenant_id referencing core_tenants.id).
- Core ships Drizzle schema + SQL migrations in its package (`migrations/`), numbered with its own sequence.
- One migration runner, run order: core migrations first, then product migrations. The product repo's migrate script calls `core.migrate(db)` then its own. A product migration may depend on core migration N or lower; record the minimum core version in the product migration metadata and fail if the installed core is older.
- Migration changes in core must be expand-then-contract: add (nullable or with default) in release N, backfill, make strict or drop in release N+1 or later. Never drop in the same release.
- Core migrations are forward only. No down migrations; fix forward.
- Seed is idempotent and separate from migrations (see registry above).
- Money, ids and timestamps follow books rules (bigint minor units; check the db package for id and timestamp conventions and keep them).
- Test DB: core has its own integration suite against a real Postgres (docker compose like books `test:db:up`) and a published test helper so products can run core migrations in their tests.
- Neon HTTP driver has no real transactions. Core code must not rely on multi-statement transactions until the Hyperdrive + postgres.js move (see saas spec decisions); write core services behind a transaction-capable repository port so both drivers work.

## 7. Packaging, semver and release

- New repo avuny/core, pnpm + turbo, same toolchain versions as books (pnpm 11, node >=20.19, TypeScript 6). Packages scoped `@avuny/core-*`.
- Publish to GitHub Packages (private registry on the avuny org), `restricted` access. Decision for Khaled if he prefers another registry.
- Versioning: independent per package (changesets), semver strict. Registry contract has its own number, `contractVersion`; core refuses a product registry that declares an incompatible major.
- Breaking changes (major): registry shape change, removed export, core migration that needs product action, permission key rename. Each needs a migration note in CHANGELOG.
- Minor: new optional registry field, new core module, additive migration.
- Patch: bug and security fixes. Security fixes get a release and a notice to each product repo's issues.
- Products pin exact or tilde versions. Updates arrive by an automated PR (renovate or dependabot) on dev; the product's CI (typecheck, API int tests, web e2e) is the gate.
- Core CI: typecheck, lint, unit, integration against Postgres, a `contract-compat` job that installs the sample product(s) at the previous version and runs their tests against the new core build.
- Keep a `examples/minimal-product` in core that uses only the registry, to prove a new SaaS can boot from core alone.
- Releases follow the books rule: dev to main is Khaled's call. Publishing a package version needs his approval until he says otherwise.

## 8. Extraction order (starts after hub P1 works)

Gate: hub P1 (workspaces, projects, roles/permissions/tokens/invites) merged to dev and green. Until then, hub copies from books but keeps the same module boundaries, folder names and a single registry file in the shape of section 5.

Phase 0, design (docs only). Diff books and hub copies of auth, rbac, tenancy, invitations, limits, audit, i18n. List real differences; each difference is either a registry field, a hook, or a product concern. Decide terminology (tenant), table prefix and registry shape. Output: updated version of this doc approved by Khaled.

Phase 1, create avuny/core with tooling, CI, the minimal example, and core-registry (types, define-product, validator, derivations). Books registry.ts is split: core parts vs books parts, and books runs a generated output equal to today's (snapshot test proves permission catalog, event list and sidebar tree are identical before and after).

Phase 2, stateless packages: i18n, server-kit, config presets, core-ui base. Lowest risk, no DB. Books and hub consume them.

Phase 3, rbac + audit + registry-driven seed. Move evaluator and resolver (pure code, existing tests move with it). Then core tables with `core_` prefix. For books, rename tables by expand-then-contract migration over two releases; dev first, prod only with Khaled's approval and a dry run (production data writes are asked per case).

Phase 4, auth + tenancy + invitations. Highest risk: sessions and tokens. Run old and new in parallel on dev, verify login, refresh, OTP, throttling, invitation accept, e2e auth tests green. Hub gets username invites and scoped tokens here if not yet in core.

Phase 5, plans, subscriptions, limits, entitlements. Mostly built fresh in core (books has them as planned). Hub's env limits become the first plan-less limits provider. Billing and payment stay in books until they exist.

Phase 6, core-ui screens and the shared admin app (roles, invitations, auth, tenant switcher, sidebar, settings, billing pages, platform admin web and server). Books and hub web apps switch. Details in section 12.

Phase 7, cleanup. Delete the copies from books and hub. Update AGENTS.md and `.agents/` in all three repos with the new rules (see section 9).

Every phase is its own PR set to dev, one owner, green CI, no behavior change in the product (refactor only). Each phase ends with: both products pass their full suites on the new core build.

## 9. Rules for agents after the extraction

- Never edit core code inside a product. Fix it in avuny/core, release, bump. Add a lint rule or CI check that fails if a product contains files in core-owned paths.
- A product needing a core change opens an issue on avuny/core first.
- AGENTS.md in each product points to core docs. Core has its own AGENTS.md, module docs and a REGISTRY.md like books.
- Bots in this repo family are named Avuny-Bot-00x only. Commit author and issue text follow that.
- Git: branch + PR to dev, merge on green only, one owner per area, 'dev to main' is Khaled's.

## 10. Risks

1. Wrong seams from extracting too early. Mitigation: the hub gate and phase 0 diff.
2. Table rename on books production data. Mitigation: expand-then-contract, dry run, approval.
3. Auth regression. Mitigation: parallel run on dev, e2e auth.
4. Core becomes a bottleneck for products. Mitigation: hooks and registry fields instead of forks; minor releases cheap.
5. Neon HTTP no transactions. Mitigation: repository ports.
6. Registry grows into a config monster. Mitigation: only data, no code, validator rejects unknown fields.

## 11. Open questions for Khaled

1. Tenant term: keep "organization" in core, use "workspace", or a neutral "tenant" with product labels? (Recommended: tenant in code, labels per product.)
2. Registry for packages: GitHub Packages private (recommended) or another?
3. Table prefix `core_` and renaming books tables on prod: OK, given prod is test data today?
4. Who owns avuny/core: a single Avuny-Bot-00x? (Recommended: one owner for core, others submit PRs.)
5. Should scoped tokens and bot identities (built fresh in hub) be promoted to core so books can use them too?
6. Billing and payments: leave in books until they exist, or build them in core from the start?

## 12. Addendum: shared UI shell and shared admin app

Added Dec 2, 2026 at Khaled's request: most of the UI shell and the admin side are the same in every SaaS, so core owns them too. Core still only holds what every SaaS needs (rule 12.5).

### 12.1 Where this comes from in books (read before extracting)

- Web app: apps/web. Sidebar and layout code is split by area: features/organization/dashboard/org-dashboard-layout.tsx and org-dashboard-sidebar.tsx, features/organization/settings/org-settings-layout.tsx and org-settings-sidebar.tsx, features/user/settings/settings-layout.tsx and settings-sidebar.tsx. The switcher is features/organization/list/organization-switcher.tsx. Routes are under apps/web/src/routes (auth, invitations, organization, organization/create). Language switch: components/buttons/language-button.tsx.
- Invitation screens: features/invitation-module (list, create form and dialog, accept view, inbox of my invitations).
- Role screens: features/role-module (role-permissions-field, role-permissions-summary, lib/role-permissions.ts).
- Shared UI package: packages/ui (imported as @workspace/ui) with blocks app-sidebar, form (and fields), data-table, modal, multi-step.
- Sidebar data: the server stores sidebar tables, seeded from the registry (SIDEBAR_GROUPS, SidebarSpec in packages/contracts/src/modules/registry.ts). There is a sidebar server module with its own permissions file. So the sidebar is already data-driven; only the registry content is books-specific.
- Admin side: apps/platform-web (Vite, TanStack Router and Query, react-hook-form, port 5174, deploys with wrangler) and apps/platform-server (modules platform-auth, platform-role, platform-admin with bootstrap via PLATFORM_BOOTSTRAP_EMAIL). DB areas: packages/db/src/schema/platform (admins, roles, sessions, invites, audit-events). Env: PLATFORM_API_URL, PLATFORM_AUTH_TICKET_SECRET, PLATFORM_TOTP_ENC_KEY. The platform admin has its own auth, roles and TOTP, separate from tenant users.
- Books plan, subscription and billing code is only planned (docs/features/REGISTRY.md), so the plans and billing screens are built fresh in core, not extracted.
- Check every path above against dev before moving anything. They were read on Dec 2 and the layout may have moved.

### 12.2 Registry-driven sidebar and tenant switcher

- The sidebar renderer lives in core-ui and reads only the registry output: groups, items (label en/ar, icon, path, permission key, optional feature flag). It has no product names and no hard-coded items. Core items (users, roles, invitations, audit, settings, billing) come from core. Products add their own through the registry.
- Visibility rule stays as in books: an item shows when the user holds the permission, and, if the item sets a feature flag, when the plan enables it. The `product: ProductModuleKey` and `requiresModuleEnabled` fields become a generic `feature` key resolved by core-plans.
- Tenant switcher: lists the tenants the user belongs to, switches the active one, offers "create tenant" and the invitations inbox. Core calls it `tenant` in code and routes. Each product sets the visible word in the registry `tenant.labels` (en and ar, singular and plural): books says organization, hub says workspace. Routes keep the product's URL segment from the registry (`/organization/...` for books so no existing link breaks).
- Paths are tenant-relative and the shell prefixes the active tenant, as books does now.
- Hierarchical scopes (hub: workspace > project > chat group) show as an optional second switcher level driven by `tenant.scopes`. Books leaves it off.

### 12.3 Shared platform admin app

The admin side ships as a deployable app from core, not only as packages.
- `@avuny/core-platform-admin-server` (Hono) and `@avuny/core-platform-admin-web` (Vite) are the books platform-server and platform-web with books concepts removed. A product mounts them with its registry and gets the same admin.
- Screens: platform sign-in with TOTP, platform admins and roles, invites, tenants (list, detail, suspend, reactivate), users, plans (configurator), subscriptions, limits, audit log viewer, registry viewer (shows the product registry: modules, permissions, events, sidebar).
- Platform admin auth stays separate from tenant auth (own tables with the `core_platform_` prefix, own sessions, own secrets). Never mix platform admins with tenant users.
- Product-specific admin pages plug in through the registry as extra admin sidebar items pointing to product-provided components or routes. Core has no knowledge of them.
- Each product deploys its own admin instance against its own database. There is no shared multi-product admin database. A single admin for several products is out of scope.
- Bootstrap of the first platform admin keeps the books mechanism (an env var with the email), now defined in the core env schema.
- Sidebar for the admin app is built from the same registry mechanism, with its own group list owned by core.

### 12.4 UI packages shipped by core-ui

Ready screens, each as a package export with props for data and callbacks, and no product text inside:
- Auth: sign-up, sign-in, OTP, forgot and reset password, email verification.
- Roles: role list, role editor with the permission matrix built from the registry, member assignment.
- Invitations: send, list, accept, inbox of my invitations.
- Members: tenant members list, deactivate, change role.
- Settings: profile, language, security (password, sessions), tenant settings.
- Billing: current plan, usage against limits, upgrade or downgrade, invoices. Built fresh after core-plans exists. Hidden when the product declares no plans.
- Audit log viewer for tenants.
- Layout pieces: app shell, sidebar, tenant switcher, language and theme buttons, data-table, form blocks, modal, multi-step (from packages/ui).
i18n: every string is en and ar from day one, through core-i18n, with RTL layout tested. A product can override any label from the registry or by passing its own message bundle. A missing ar string fails CI (registry validation rule 4 extends to UI messages).
Screens must be unstyled by product: theme tokens (colors, radius, fonts) come from one theme file the product provides.

### 12.5 Rule: core holds only what every SaaS needs

- A feature enters core only when two products need it or it is part of 12.2 to 12.4. Until then it stays in the product.
- Anything used by one product stays there, even if it looks generic (books reports, CRM, hub chat).
- Core UI pieces expose extension points (slots, registry fields, callbacks) instead of options per product. If a product needs a fork of a screen, the screen is not core yet.
- Core does not grow a theming or page-builder system. One theme file, one registry.
- Every new core export needs: a user in books and a user in hub (or the minimal example), a test, and an entry in core REGISTRY.md. No speculative modules.

### 12.6 Plan changes caused by this addendum

- Phase 0 also diffs the books and hub shells (sidebar, switcher, auth, invitations, settings) and the books platform apps, and lists what differs.
- Phase 1 includes `examples/minimal-product` showing the shell, switcher and admin app booting from a registry alone.
- Phase 6 is split:
  - 6a: core-ui shell, sidebar renderer, tenant switcher, auth, roles, invitations, members, settings screens. Books and hub web switch.
  - 6b: shared admin app (server and web). Books platform apps switch to it, behavior unchanged, snapshot and e2e green.
  - 6c: billing and plan screens, after phase 5.
- Hub P1 should already build its shell, sidebar and switcher from its registry file and keep them in folders free of hub imports, so 6a is a move and not a rewrite.
- Each sub-phase is its own PR set to dev, one owner, green CI, no visible change in the product.

### 12.7 New risks and open questions

Risks: (1) the admin app needs two deployments per product (Cloudflare workers), more ops. (2) Core UI screens get too configurable. Mitigation: rule 12.5. (3) The books URL segment and labels must not change for users.
Open questions for Khaled (defaults in brackets, bots proceed with the default unless he says otherwise):
7. Does the platform admin ship as a ready app that products deploy as-is [yes], or only as packages each product assembles?
8. Should tenant URLs keep the product word (books /organization, hub /workspace) [yes, from the registry]?
9. Is billing UI in core from the start [no, after core-plans in phase 5, 6c]?
