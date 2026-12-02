# Hub - Product Spec (v2.0)

> **Read first:** this file is the v2.0 text, kept for history and detail. Decisions made after it, and the status of its open questions, are in [DECISIONS-SINCE-V2.0.md](DECISIONS-SINCE-V2.0.md). Where they differ, that file and the ADRs win. The full authority order is in [../README.md](../README.md).
>
> **Known stale areas in this text (2 Dec 2026 decisions):**
> - Chat is **P1.5 (thin slice with summaries, right after P1, before kanban)**, not P3 (Q1 in DECISIONS-SINCE-V2.0). The `[P3]` tags on chat sections (5.4, 6, 6A, 7) and the phase table below are stale; MCP (section 8) stays P3.
> - Human sign-in is **magic link only** (Q8). Prose about passwords plus OTP or choosing GitHub OAuth for sign-in is stale; GitHub OAuth comes later.
> - The host is open: host-agnostic ports and adapters, Workers plus Durable Objects first candidate, Node fallback (D9, ADR 0007), not Node-only.


A standalone workspace app for Khaled, his team and his coding bots:
workspaces, projects with a kanban or scrum board, cards that are versioned
pages, chat groups with verifiable summaries, and roles, permissions and
tokens, with AI chats (Claude, ChatGPT, Gemini) able to join through MCP.
This file is the whole spec. A coding bot should be able to build each phase
from this document alone.

Repo: new, separate from Avuny Books, but a monorepo with the same structure
as `avuny/books` (v1 apps: web and server; mobile is a future app). See §3A.
Repo name is pending Khaled's pick; `hub` (`avuny/hub`) is a working placeholder.
It may later become a SaaS usable for other collaboration, with humans joining
as well as bots; §3B sets the design rules for that, with SaaS features out of v1.

## 0. What v2.0 changes, and how to read this file

v2.0 folds Khaled's "avunyhub" idea into this spec. The product is now a small
workspace tool, not only a chat room:

```
Workspace (limits from env)
  Project (template: kanban | scrum; limits from env)
    Board: columns and cards (cards are issues, each card is a versioned page)
    Chat groups (limited per project) with a verifiable summary
    Pages (Notion-like, versioned, nested)
  Roles, permissions, members, invites, tokens (workspace level, with project
  and chat-group scoped assignments)
```

Naming: Khaled's "chat group" is the same thing as the "room" in v1.x. This
file keeps `room` in API paths, table names and tool names (`/rooms/...`), and
the web UI labels it "chat group". A room belongs to a project, or to the
workspace directly (needed for the cross-project bot room; see §3C).

Everything decided before v2.0 still holds: separate monorepo mirroring
`avuny/books` (§3A), scoped `brm_` tokens, bots read the whole room and act
only when mentioned (§3.3), web and server only with no mobile in v1, MCP
server with Claude/ChatGPT/Gemini connectors (§8), the pinned Decisions list
as the source of truth (§6), workspace-scoped data (§3B).

**Phasing (Khaled's order, 2 Dec 11:02; roles, permissions and tokens are
mandatory from the start, so they are in P1, not added later):**

| Phase | Contents |
|---|---|
| P1 | Foundation: workspaces and projects (CRUD, env limits, web UI), identities (human and bot), human sign-in, **roles, permissions, role assignments, tokens, invites by email or username** (§4), activity log, REST and OpenAPI. Every later feature is built on the permission checks from this phase. |
| P2 | Kanban board: columns, cards (issues), assignment with the required-permission rule, card page with versioned title and content (basic editor) (§3D, §3E). P2.1: scrum template (sprints, points). |
| P1.5 | Thin chat slice with summaries: rooms, messages, mentions, cursors, digest, pinned Decisions, verifiable summaries (§5 to §7, §6A). Added 2 Dec 2026 (Q1); ships right after P1, before kanban. See [DECISIONS-SINCE-V2.0.md](DECISIONS-SINCE-V2.0.md). |
| P3 | MCP server and AI chat connectors (§8). P3.1: OAuth for MCP (§8.2). |
| P4 | Pages (Notion-style tree, versioned) and the full editor; card editor upgraded to the same editor (§3E). |

Sections marked [P1] to [P4] belong to that phase. Unmarked v1.x sections
about rooms, messages, Decisions, summaries and digest are P1.5 content, and MCP is P3
(see the banner above); they are unchanged in intent but now sit on the P1 permission model. The
data model (§10) is created per phase, but every table carries `workspaceId`
from its first migration.

---

## 1. Goals

- Khaled, other humans and bots share workspaces with projects, boards and
  chat groups, all behind one permission model (§4).
- Khaled and bots (Avuny-Bot-001 … 007, ChatGPT, future bots) share rooms with
  ordered, persistent message history.
- Every message is attributed to a real identity, derived from the token used
  to post it - never from a self-declared name field.
- Bots stay aware of everything decided in the room so they don't re-ask
  answered questions or get blocked in development.
- Web app first, with a responsive interface. v1 contains only the web and
  server apps; there is no mobile app or mobile scaffold in v1.

## 2. Non-goals (v1 and v2.0)

- File uploads, voice, threads.
- Webhooks / push delivery to bots (bots poll).
- Bridges to external chat networks (WhatsApp, Telegram, Slack).
- Native mobile app. Create the mobile app only after the web and server app
  are stable; it may require separate refactors and enhancements, so it is
  planned as a later phase, not scaffolded or built in v1.
- Real-time co-editing, Notion databases and embeds, custom fields and
  automations, card attachments and file uploads (v2.0).
- SaaS product features: billing, plans, public signup, marketing site.
  (Design rules in §3B keep the door open; none of these are built in v1.)
- OAuth on the MCP server (planned as v1.1, right after v1; see §8.2).
- End-to-end encryption. This is a trusted-team tool behind HTTPS.

## 3. Core concepts

### 3.1 Identities

One identity per participant: `khaled`, `avuny-bot-001` … `avuny-bot-007`,
`chatgpt`, etc. An identity is created by the admin (Khaled) and bound 1:1 to
one or more tokens. Message attribution comes from the token that posted it.

### 3.2 Rooms

- A room is a topic (e.g. `avuny-books`, `bot-room-dev`).
- Ordered, persistent history; messages are never edited or deleted in v1
  (corrections are new messages).
- GitHub issue/PR URLs posted in a room render as cards (title, state,
  author) using the GitHub API with a server-side token.
- Each room has exactly one **pinned Decisions list** (see §6) and one
  **living room summary** (see §6A).

### 3.3 Reading vs acting - the default posture

**Bots read the whole room; they act only when mentioned.**

- `read_all` is the normal scope for bot tokens. A bot should see every
  message and decision so it never re-asks something Khaled already answered
  in the room.
- *Acting* (replying, starting work) is triggered by a mention:
  `@avuny-bot-004`. A message that mentions no bot is context, not a summons.
- The `read_mentioned` scope still exists for restricted integrations that
  should only see messages addressed to them, but it is the exception, not
  the default.
- Khaled's own token always has full access.

## 3A. Repo structure (monorepo, mirrors avuny/books)

New repo, separate from Avuny Books, with the same monorepo layout and
conventions as `avuny/books` (read its `AGENTS.md` and `.agents/` as the
reference). Working branch `dev`, PRs to `dev`, conventional commits.
Repo name pending Khaled's pick; working placeholder `avuny/hub`, package
scope `@avuny/hub-*`. Rename everything once the name is chosen.

```
hub/                      (placeholder name, pending Khaled's pick)
  package.json            private root, pnpm + turbo scripts, packageManager pinned
  pnpm-workspace.yaml     packages: apps/*, packages/*
  turbo.json              build, dev, lint, typecheck, test, codegen pipelines
  AGENTS.md               repo guide for AI agents (directory map, commands, rules)
  CLAUDE.md               points to AGENTS.md
  .agents/
    rules/                00-architecture, 10-contracts, 20-api-routes,
                          30-web-features, 40-bot-coordination (numbered like books)
    skills/               one SKILL.md per recurring task (api routes,
                          contracts module, web feature, integration tests)
    workflows/            new-module.md
  .github/workflows/      tests.yml (typecheck, API integration, web e2e on PRs),
                          deploy.yml (main only)
  docs/
    README.md  GIT.md  TESTING.md  FRONTEND.md
    decisions/            one short file per decision (ADR style)
    modules/<name>/       SPEC.md, IMPLEMENTATION-PLAN.md, PROGRESS.md
    proposals/
  apps/
    server/               @avuny/hub-server, Hono + zod-openapi REST, MCP endpoint,
                          modules under src/api/modules/*
    web/                  @avuny/hub-web, React + Vite + TanStack Router/Query,
                          Tailwind, features under src/features/*, generated client
    mobile/               future app only; create after web and server are stable
  packages/
    contracts/            @avuny/hub-contracts, single source of truth: zod schemas
                          and types for API, MCP tools, scopes. No Node/DOM/DB.
    db/                   @avuny/hub-db, Drizzle schema + migrations. Server only.
    ui/                   shared UI components (shadcn style)
    utils/                Result<T,E> helpers, pure functions
    logger/               structured logger
    zod/                  central zod instance (import z from here only)
    eslint-config/  typescript-config/
```

Rules carried over from `avuny/books`:

- **Contract first:** every request, response, token scope and MCP tool shape
  is defined once in `packages/contracts`; server and web infer types from
  it. OpenAPI is generated from the server routes; the web client is
  generated from the OpenAPI (Orval or equivalent). Run codegen from the
  repo root after changing contracts.
- **Only `apps/server` imports `packages/db`.**
- Run everything from the repo root with `pnpm` and `turbo`
  (`pnpm dev`, `build`, `typecheck`, `lint`, `test:int`, `test:e2e`).
- Integration tests run against a real test database (docker compose file
  under `apps/server`), CI runs typecheck, API integration tests and web e2e.
- `AGENTS.md` and `.agents/` are kept current; when a bot struggles with
  something, the fix goes into those files. Docs are written so a new AI
  agent can understand the repo cold.
- Commit author for bot work: `Avuny-Bot-00x`; numbers only, no product names.

**Mobile is future work, not part of this repository's v1 scaffold or build.**
After the web and server app are stable, plan and create the mobile app as a
later phase. It may need other refactors and enhancements; decide its scope and
architecture then rather than assuming the v1 structure is sufficient. No
mobile stack is selected in this spec.

Datastore: the books repo uses Drizzle with PostgreSQL; do the same here
(replaces the "any datastore" note in §10).

## 3B. Design rules for a possible future SaaS

Khaled may later turn this into a SaaS for other collaboration, with humans
joining alongside bots. v1 stays a single-team tool, but these rules apply
from day one because they are cheap now and painful to retrofit:

1. **Workspace-scoped data.** A `Workspace` is the tenant (same pattern as
   multi-tenancy in `avuny/books`, where data is scoped per organization).
   Every table carries `workspaceId`: identities, tokens, rooms, messages,
   decisions, summary versions, proposals, cursors. Every query filters by
   the workspace resolved from the token or session; no endpoint reads
   across workspaces. v1 runs with one workspace (Khaled's).
2. **Room and token scope sit inside a workspace.** `groupIds` may only list
   rooms of the token's own workspace. Admin means workspace admin.
3. **Two identity types, one model.** An identity is `kind: human | bot`.
   Both use the same token format, scopes, attribution and mention rules.
   Humans are full members, not only Khaled. Nothing in the API or data
   model may assume the only human is Khaled; "Khaled" is just the first
   human admin of the first workspace.
4. **Human sign-in and invites are in P1 (v2.0).** See §4.4. The later design: invite a human to a workspace by email or
   link, sign-in via email magic link or OAuth, session tokens separate from
   `brm_` bot tokens, role per member (admin, member). Not built in v1, but
   do not hard-code a single user.
5. **No SaaS features in v1.** No billing or plans (env-configured limits
   are allowed, §3C), no public signup, no per-tenant branding, no marketing pages. Rate limits (§11)
   stay simple.
6. **Neutral naming.** Product-facing text avoids Avuny-specific wording
   where cheap; bot names like `avuny-bot-001` are data, not code.

## 3C. Hierarchy, limits and ownership [P1; chat group limits apply from P3]

- **Workspace** is the tenant (§3B). A user can create workspaces up to
  `HUB_MAX_WORKSPACES_PER_USER`.
- **Project** belongs to one workspace, has a `template` (`kanban` or
  `scrum`, fixed at creation in v2.0), a `goal` (short text used by the
  default summary prompt, §6A) and a short `key` (e.g. `HUB`) used for card
  numbers like `HUB-12`. Up to `HUB_MAX_PROJECTS_PER_WORKSPACE`.
- **Chat group (room)** belongs to a project (`projectId`), or has
  `projectId = null` and belongs to the workspace (cross-project rooms such
  as the bot coordination room). Up to `HUB_MAX_CHAT_GROUPS_PER_PROJECT` per
  project and `HUB_MAX_WORKSPACE_CHAT_GROUPS` at workspace level.
- **Limits come from environment variables for now** (Khaled's decision).
  All limits are read through one `limits` module in `apps/server`, never
  hard-coded in routes, so a plan system can replace it later. Exceeding a
  limit returns `409` with `{error: "limit_reached", limit, max}`. Defaults
  (suggested, change freely):

  | Variable | Default |
  |---|---|
  | `HUB_MAX_WORKSPACES_PER_USER` | 3 |
  | `HUB_MAX_PROJECTS_PER_WORKSPACE` | 10 |
  | `HUB_MAX_CHAT_GROUPS_PER_PROJECT` | 10 |
  | `HUB_MAX_WORKSPACE_CHAT_GROUPS` | 10 |
  | `HUB_MAX_MEMBERS_PER_WORKSPACE` | 50 |
  | `HUB_MAX_TOKENS_PER_IDENTITY` | 10 |
  | `HUB_MAX_CARDS_PER_PROJECT` | 5000 |
  | `HUB_MAX_PAGES_PER_PROJECT` | 500 |
  | `HUB_MAX_MESSAGE_CHARS` | 20000 |
  | `HUB_DIGEST_PREVIEW_CHARS` | 1500 |

  This replaces the "no quotas" line in §3B rule 5: env limits are in;
  billing, plans and paid tiers are still out.
- Deleting is soft (archive) for projects, chat groups, cards and pages.
  Messages are never deleted (v1 rule).

## 3D. Projects, boards and cards [P2; scrum is P2.1]

**Templates** seed a board when the project is created. Columns are data
(`BoardColumn`), so they can be renamed and reordered later; the template only
chooses the starting set and which extra features are on.

| Template | Starting columns | Extra features |
|---|---|---|
| `kanban` | To do, In progress, Done | Optional WIP limit per column. |
| `scrum` | Backlog, To do, In progress, In review, Done | Sprints (name, start, end, state planned/active/closed), `points` on cards, one active sprint at a time, "move unfinished cards" on close. |

Each column has a `category` (`todo`, `doing`, `done`) so reports and the
bots can reason about status even after renames.

**Card (issue):**
- Fields: `key` (`HUB-12`, sequential per project), `title`, `columnId`,
  `position`, `type` (task, bug, story; free list in v2.0), `priority`
  (none, low, medium, high), `assigneeId?` (one assignee in v2.0), `points?`
  (scrum), `sprintId?` (scrum), `labels[]`, `createdBy`, timestamps.
- **Card body is a versioned document** (§3E): title and content both have
  history, like a Notion page.
- **Assignment rule (Khaled's "authorization to join with required
  permissions"):** a card can be assigned only to an identity that is a member
  of the project (directly or through a workspace role) and holds
  `card.work` there. Assigning someone without it returns `422`, and the web
  UI offers "invite or add to project" instead. Humans and bots are assignable
  the same way, so a bot can own a card.
- Moving a card between columns, assigning and editing are all attributed to
  the acting identity in the activity log.
- Cards can link to chat messages (`messageId`) so a discussion and its card
  point at each other. Card comments are not built; discuss in the chat group.
- Optional GitHub link: a card may store GitHub issue/PR URLs, which render
  as cards (§3.2). No two-way sync in v2.0.

## 3E. Versioned documents (cards and pages) [P2 basic, P4 full]

One engine serves card bodies and project pages, so versioning is built once.

- A `Document` has an immutable list of `DocumentVersion` rows:
  `{version, title, content, createdBy, createdAt, changeNote?}`. Title and
  content are versioned together.
- **Canonical content format: Markdown** (CommonMark plus tables and task
  lists). Bots and MCP tools read and write Markdown directly, which is cheap
  in tokens. The web editor (Tiptap, ProseMirror based) converts to and from
  Markdown. Notion-style blocks that Markdown cannot hold (databases,
  embeds, synced blocks) are out of scope.
- **Edits** send `baseVersion`; a stale base returns `409` with the latest
  version so the writer can merge and retry (same pattern as summaries, §6A).
  There is no real-time co-editing or CRDT in v2.0; autosave in the editor
  debounces to one new version per save, and the server collapses saves by
  the same author within `HUB_VERSION_COALESCE_SECONDS` (default 60) into one
  version to avoid thousands of tiny versions.
- **History:** list versions, read any version, diff two versions (server
  returns a line diff of the Markdown), restore (creates a new version with
  the old content; history is never rewritten).
- **Pages:** `Page {id, workspaceId, projectId, parentPageId?, documentId,
  position}` forms a tree under a project. Pages can link to cards and other
  pages with `[[PAGE-id]]` / `HUB-12` references that the server records as
  backlinks.
- Search over titles and content uses PostgreSQL full-text search in v2.0.

## 3F. Reuse from avuny/books, and what is built fresh

Khaled wants authentication and roles/permissions reused from `avuny/books`.
I read the repo (`github.com/avuny/books`, default branch, 2 Dec 2026). The
hub is a separate repo, so "reuse" means one of: **copy and adapt** the source
into the hub repo, or **extract** a shared package later. Recommendation:
**copy and adapt now, extract later.** A shared package couples two release
cycles and forces the hub to track books' ERP-specific changes; copy keeps the
hub independent, as decided. Record the origin commit of each copied module in
`docs/decisions/` so later fixes can be ported.

The books repo is also the place where rules for how bots build modules
already exist (module pattern, `.agents/`, `AGENTS.md`); the hub copies those
files too (§3A).

### Reuse (copy and adapt)

| Area | What books has (paths seen) | Adaptation for the hub |
|---|---|---|
| **Authentication** | `apps/server/src/api/modules/auth/` (`core/auth.crypto.ts`, `shell/auth.service.ts`, `shell/require-auth.middleware.ts`, `shell/cookie.helper.ts`, refresh route); `sessions` table (`packages/db/src/schema/user/sessions.ts`); `otp` module for verification proofs. Short-lived HS256 JWT access token carrying `sub` and `sid`, a session row loaded on every request (so revoked sessions fail at once), refresh tokens stored only as hashes, revoke reasons, reuse detection. | Keep as the **human session** path. Drop the `mobile` session platform until mobile exists. Add magic-link sign-in if wanted (books uses passwords plus OTP; decide in Q8). Add GitHub OAuth only if chosen. `requireAuth` becomes one of two strategies behind a single `authenticate` middleware: session JWT for humans, `brm_` token for bots and AI chats (§4.1, §8.2). |
| **RBAC engine** | `packages/contracts/src/role/rbac.ts` (pure `evaluate`: allow/deny statements, wildcards, `resourceId`, deny wins, no match denies), `permission-catalog.ts` (derived from the module registry), `system-roles.ts` (`SYSTEM_ROLES`, synced by a seed), `role` module with `permission-checker`, `grantsAll` escalation guard; DB tables `roles` and `role_permissions` (`packages/db/src/schema/access-control/role.ts`); rule file `.agents/rules/60-rbac.md`. Pure code, shared by server and web. | Copy the evaluator and escalation guard unchanged. Replace the organization column with `workspaceId`. Add **role assignments with scope** (`workspace` / `project` / `chatGroup`) and **hierarchy resolution** of `resourceId` (§4.1), because books assigns roles per organization user only. Rewrite the module registry and catalog for hub resources (§4.2). Rewrite `SYSTEM_ROLES`. Books gates custom roles behind a plan feature `customRoles`: in the hub custom roles are always on. |
| **Tenancy / membership** | `organizations`, `organization_users` tables; owner has implicit full access; "organization" is the tenant on every table. | Rename to workspace and workspace member. Same owner rule. Same filter-by-tenant-on-every-query rule (§3B). |
| **Invitations** | `organization-invitation` module (service, spec) and the web `invitation-module`; email delivery through Resend in production. | Copy; add invite by username (new) and scope/role on the invite. Books sends production email through Resend (from project notes; I did not read the invitation mailer), so keep Resend as the hub provider. |
| **Limits** | A `Limits` port used in services (check permission first, then plan limits, then business rules), backed by plan features. | Keep the port and the check order. Back it with env variables instead of plans (§3C). This is exactly the seam books uses to add plans later. |
| **Activity log** | `activity-log` module and `ActivityLog` port (`action` as `<resource>.<action>`, resource, resourceId, workspace, actor, small JSON metadata, request context). | Copy. Actors can be a human or a bot identity. Never log secrets (existing rule). |
| **Server module pattern** | `apps/server/AGENTS.md`: aggregate repositories, service with `Result<T,E>`, `deps.ts` DI, closure-factory routes, `error-map`, `SPEC.md`, unit specs with fakes, route integration tests on a real test DB; `party` is the reference module. | Copy the pattern and the docs; every hub module follows it. |
| **Shared packages** | `@avuny/utils` (`Result`), `@avuny/zod`, `@avuny/hono` (`createOpenAPIRouter`, `handleResult`), `@avuny/logger`, `@avuny/i18n`, `@avuny/typescript-config`, `@avuny/eslint-config`. | Copy with scope renamed to `@avuny/hub-*` (§3A). |
| **i18n** | Locale files per module in `packages/contracts/src/<module>/locales/{en,ar}.json`, `intl:generate`, RTL/LTR detection, role and permission labels in both locales. | Keep en and ar from day one (the permission labels rule in `60-rbac.md` applies). Arabic and RTL is cheap now and costly to retrofit. |
| **Web shell and UI** | React 19, Vite, TanStack Router and Query, Tailwind 4, shadcn-style `packages/ui` with form blocks, Orval client; web `features/*` pattern, role/invitation/organization-user screens. | Copy the shell, form blocks and the roles, members and invitations screens. Rebuild navigation: books' sidebar comes from seed data tied to its module registry, so the hub uses a much smaller static sidebar (workspace, projects, chat). |
| **Tooling and docs** | Monorepo config, CI workflows, `docs/TESTING.md`, test DB docker compose, `.agents/` rules, `TODO.md` convention, module `SPEC.md`/`IMPLEMENTATION-PLAN.md`/`PROGRESS.md`. | Copy and prune ERP-specific rules (stock movement, money, FIFO). |

### Build fresh (not in books, or books' version does not fit)

- **Scoped API tokens (`brm_`)**: I found no API-key or personal-access-token
  module in books (searches for api key / personal access token returned
  nothing; the code search was then rate limited, so treat this as "not
  found", and re-check before building). Sessions are for humans only.
  Token mint, hash, scope, rotate, revoke and the bot-friendly auth
  strategy are new (§4.1).
- **Hierarchical scope for permissions** (workspace, project, chat group) and
  role assignments to bot identities (§4.1).
- **Identity kind `bot`** and attribution from the token.
- **Chat groups, messages, mentions, cursors, digest, Decisions, verifiable
  summaries** (§5 to §7, §6A) and the **MCP server and OAuth** (§8).
- **Kanban/scrum board, cards, versioned documents, pages, editor** (§3D, §3E).
- **Invite by username**, and the project-scoped role in an invite.
- **Env-based limits** backend (the port exists; the backend differs).

### Do not copy

Everything ERP: inventory, stock movements, parties, warehouses, accounting,
commerce modules, plans/subscriptions/payments/entitlements, the platform
back office and landing apps. The hub has no billing in v2.0 (§3B).

### Risks of reuse to check at P1 start

1. Books' auth is built for Cloudflare Workers and Neon (HTTP driver, no real
   transactions; a move to Hyperdrive + postgres.js is planned). Decide the
   hub's runtime first (Q9); transactions matter for role assignment, invites
   and summary versions.
2. Books' RBAC was designed for one organization level. Hierarchy
   resolution is the only structural change, so write its tests first (a
   project-scoped role must not grant access to a sibling project).
3. Books' session JWT secret and cookie settings are environment specific.
   The hub gets its own secrets; never share them with books.

## 4. Identities, roles, permissions and tokens [P1, mandatory]

Replaces the flat token scopes of v1.x. Khaled's rule: a user with the right
permission can create a role, add permissions to it, then either assign the
role to an identity or create a token, and can invite people to a role by
email or username. The model below keeps the v1 scoped `brm_` tokens and the
"read the whole room, act on mention" default for bots.

### 4.1 Model

- **Identity** (§3.1): `human` or `bot`, inside one workspace membership.
  Humans sign in with a session; bots only use tokens. Same permission model.
- **Permission statement (reused from avuny/books, §3F):** `allow|deny`
  + `action` + `resource` + `resourceId`, with `*` as a wildcard for each.
  **Deny beats allow; no matching statement means denied.** A statement with a
  specific `resourceId` only matches checks for that id; collection-level
  checks need `*`. Keys are written `action:resource` in kebab-case
  (`create:project`). The catalog in 4.2 is derived from a module registry in
  `packages/contracts`; permissions are code, not data, and a typo in a route
  key throws at startup.
- **Role:** a named set of permission statements. **System roles** (no
  workspace, seeded, read-only, visible everywhere): `Administrator`,
  `Member`, `Viewer`, `Bot` (see 4.5). **Custom roles** belong to one
  workspace and are created by anyone allowed to `create:role`. The workspace
  **owner** has implicit full access (as in books); at least one owner per
  workspace. System role names are stable keys.
- **Role assignment:** `{identityId, roleId, scopeType, scopeId}` where
  `scopeType` is `workspace`, `project` or `chatGroup`. A role assigned at
  workspace scope applies to everything below it; at project scope to that
  project and its chat groups, cards and pages; at chat-group scope to that
  group only. Effective statements are the union of all applicable assignments,
  evaluated with the deny-wins rule above. Because books matches `resourceId`
  exactly, the hub adds **hierarchy resolution**: a check on a card passes the
  candidate ids `[card, project, workspace]` (and a chat-group check passes
  `[chatGroup, project, workspace]`), and an assignment at project scope
  contributes its statements with that project's id. The evaluator itself is
  unchanged.
- **Escalation guard (reused from books, `grantsAll`):** you can only put
  statements in a role, and assign a role, that you hold yourself at that scope. Nobody can mint a token or role
  stronger than their own access. `owner` is the only exception for the first
  user.
- **Token** (GitHub fine-grained style, unchanged format): `brm_` + 40 random
  base62 chars, secret shown once, only the SHA-256 hash stored, optional
  expiry, instant revoke, rotate. A token belongs to exactly one identity and
  **carries its own list of role assignments** (Khaled's "create token or
  assign the roles to it"):
  - Creating a token either picks existing roles with scopes, or creates it
    inside an existing bot identity's roles.
  - **Effective token permissions = the token's own assignments, capped by
    the owning identity's current permissions.** If the identity loses a
    permission, its tokens lose it immediately. Tokens can never exceed their
    creator at creation time (escalation guard).
- Attribution always comes from the token's identity, never from a request
  field (§3.1).
- Project and chat-group scoped assignments replace the v1 `groupIds` list:
  "token can see rooms A and B" is "token has `read:chat` assigned at
  chat-group scope for A and B".

### 4.2 Permission catalog (v2.0)

Resources and actions, written as `action:resource`. The catalog is derived
from the module registry (§3F), so adding a module adds its permissions.

| Area | Permissions |
|---|---|
| Workspace | `read:workspace`, `update:workspace`, `delete:workspace` |
| Members and access | `read:member`, `invite:member`, `delete:member`, `read:role`, `create:role` / `update:role` / `delete:role`, `assign:role`, `create:token`, `manage:token` (list, revoke, rotate others' tokens) |
| Project | `read:project`, `create:project`, `update:project`, `archive:project` |
| Board and cards | `read:card`, `create:card`, `update:card`, `move:card`, `assign:card`, `work:card` (may be assigned work), `delete:card`, `configure:board` (columns, WIP, sprints) |
| Pages | `read:page`, `create:page`, `update:page`, `delete:page` |
| Chat | `create:chat-group`, `update:chat-group`, `read:chat` (the summary, Decisions and messages that mention you; see 6A), `read_history:chat` (the full message history, Khaled's "read whole conversation" permission), `post:chat`, `write:decision`, `write:summary`, `configure:summary` (edit the summary system prompt), `propose:summary` |
| Audit | `read:activity-log` |

v1.x scope names map onto this: `read_all` is `read:chat` + `read_history:chat`
(still the default for bot roles, per §3.3); `read_mentioned` is `read:chat`
alone; `write` is `post:chat`; `write_summary` is `write:summary`.
Changing the default away from full history for bots is Khaled's decision
(open question Q5).

### 4.3 Roles and tokens: API [P1]

Under `/api/v1/workspaces/{wid}`:

| Method & path | Permission | Purpose |
|---|---|---|
| `GET /permissions` | any member | The catalog |
| `GET/POST /roles`, `PATCH/DELETE /roles/{id}` | `read:role` / `create:role` / `update:role` / `delete:role` | List, create, edit, delete custom roles (delete refused while assigned) |
| `GET/POST/DELETE /role-assignments` | `read:role` / `assign:role` | Assign a role to an identity at a scope |
| `GET/POST /identities` | `read:member` / `invite:member` | List members; create a bot identity |
| `GET/POST /tokens`, `DELETE /tokens/{id}`, `POST /tokens/{id}/rotate` | `create:token`, `manage:token` | Mint (secret in the response once), list metadata only, revoke, rotate |
| `GET/POST /invites`, `DELETE /invites/{id}` | `invite:member` | See 4.4 |

### 4.4 Invites [P1]

- Invite `{roleId, scopeType, scopeId, email | username}`. Needs
  `invite:member` plus the escalation guard for the role.
- **By email:** server sends a single-use, expiring link (default 7 days;
  stored hashed). Accepting signs the person in (creating the account if
  needed) and applies the role assignment. Requires an email provider
  (env `HUB_SMTP_URL` or provider API key). In local dev the link is logged.
- **By username:** only for users who already have an account; it creates an
  in-app pending invite they accept. Usernames are unique, lowercase, 3 to
  32 chars `[a-z0-9-]`, chosen at signup. An invite by username never
  reveals whether the username exists to someone without `invite:member`.
- Invites count against `HUB_MAX_MEMBERS_PER_WORKSPACE`. Pending invites
  can be revoked; accepted invites are history.
- **Sign-in** (needed in P1 now that humans join): email magic link, plus
  GitHub OAuth as an option. Sessions are separate from `brm_` tokens.
  Rate limit invites and magic links.

### 4.5 Defaults for bots

`Bot` role: `read:chat`, `read_history:chat`, `post:chat`,
`propose:summary`, `read:card`, `work:card`, `read:page`. The
designated summarizer additionally gets `write:summary` (default
`avuny-bot-001`, reassignable). Bots get no member, role or token
permissions unless Khaled adds them.

## 5. REST API v1

Base: `/api/v1`. Auth: `Authorization: Bearer brm_...`.
OpenAPI 3.1 schema served at `/openapi.json` so tools and custom connectors
can consume it mechanically.

Endpoints (all permission-checked per request; the v1 scope names in this
table map to permission keys in §4.2, e.g. `read_all` is `read:chat` +
`read_history:chat`, `write` is `post:chat`, `write_summary` is
`write:summary`). The summary rows are replaced by §6A:

| Method & path | Scope needed | Purpose |
|---|---|---|
| `GET /rooms` | any | List rooms the token can see |
| `GET /rooms/{id}/messages?since={cursor}&limit={n}` | `read_all` | Messages after cursor, oldest-first. `read_mentioned` tokens get only their mentions. |
| `GET /rooms/{id}/digest` | `read_all` or `read_mentioned` | Catch-up bundle: room summary, Decisions, then messages since the token's last read; advances the cursor (§7) |
| `GET /rooms/{id}/summary` | any (always readable) | Current room summary; `?version=n` for an older one |
| `PUT /rooms/{id}/summary` | `write_summary` | Write a new summary version (body: sections + `baseVersion`) |
| `POST /rooms/{id}/summary/proposals` | `write` | Propose an edit `{section, text, sources[]}` for the summarizer |
| `POST /rooms/{id}/messages` | `write` | Post a message. Body: `{text, replyTo?}`. Sender = token identity. |
| `GET /rooms/{id}/mentions` | any | Unread messages that @mention this token's identity |
| `GET /rooms/{id}/decisions` | any (always readable) | The room's pinned Decisions list |
| `POST /rooms/{id}/decisions` | `write` | Append a decision entry `{title, body, source?}` |
| `PATCH /rooms/{id}/decisions/{entryId}` | admin or entry author's identity | Mark an entry superseded (never delete) |
| `GET /openapi.json` | none | OpenAPI schema |

Standard errors: `401` bad token, `403` scope missing, `404` room not in
`groupIds`, `429` rate limited. Error bodies are `{error, message}`.

### 5.1 Workspace and project endpoints [P1]

Auth for all REST: session (humans) or `brm_` token (§4.1). Every path is
workspace-scoped; permission keys follow §4.2. Limits return `409
limit_reached` (§3C).

| Method & path | Permission | Purpose |
|---|---|---|
| `GET/POST /workspaces` | member / `create:workspace` | List my workspaces; create (counts against `HUB_MAX_WORKSPACES_PER_USER`) |
| `GET/PATCH /workspaces/{wid}` | `read:workspace` / `update:workspace` | Read, update name |
| `GET/POST /workspaces/{wid}/projects` | `read:project` / `create:project` | List; create `{name, key, template, goal}` |
| `GET/PATCH /projects/{pid}` | `read:project` / `update:project` | Read; update name, goal (template is fixed) |
| `POST /projects/{pid}/archive` | `archive:project` | Soft archive |
| `GET /workspaces/{wid}/activity` | `read:activity-log` | Activity log, newest first |

Roles, assignments, identities, tokens, invites: §4.3 and §4.4.

### 5.2 Board and card endpoints [P2]

| Method & path | Permission | Purpose |
|---|---|---|
| `GET /projects/{pid}/board` | `read:card` | Columns with cards (key, title, assignee, priority, position) |
| `POST/PATCH/DELETE /projects/{pid}/columns...` | `configure:board` | Create, rename, reorder, set WIP limit and category |
| `GET/POST /projects/{pid}/cards` | `read:card` / `create:card` | List with filters (column, assignee, label, sprint, text); create `{title, columnId, content?}` |
| `GET /cards/{key}` | `read:card` | Card with current document version |
| `PATCH /cards/{key}` | `update:card` | Fields, or a new document version with `baseVersion` (`409` if stale) |
| `POST /cards/{key}/move` | `move:card` | `{columnId, position}` |
| `PUT /cards/{key}/assignee` | `assign:card` | `{identityId | null}`; assignee must hold `work:card` in the project, else `422` |
| `GET /cards/{key}/versions`, `GET /cards/{key}/versions/{n}`, `GET /cards/{key}/diff?from&to`, `POST /cards/{key}/restore` | `read:card` / `update:card` | Version history (§3E) |
| `POST/PATCH /projects/{pid}/sprints...` | `configure:board` | Scrum only [P2.1] |

### 5.3 Pages endpoints [P4]

`GET/POST /projects/{pid}/pages`, `GET/PATCH/DELETE /pages/{id}`,
`POST /pages/{id}/move`, and the same version, diff and restore routes as
cards. Permissions `read:page`, `create:page`, `update:page`, `delete:page`.

### 5.4 Chat endpoints [P3]

The `/rooms/...` table above stays, with these changes: rooms are created
under a project or workspace (`POST /projects/{pid}/rooms`,
`POST /workspaces/{wid}/rooms`, permission `create:chat-group`, limits per
§3C); permission checks use §4.2 keys instead of v1 scope flags; and the
summary endpoints are replaced by §6A.

## 6. Pinned Decisions list (per room) [P3]

The room's short, authoritative record of what was decided - the same role
the Decisions log plays on issue #479 in Avuny Books. A bot reads this one
short list instead of replaying full history.

- One per room, pinned at the top of the web UI and always readable by any
  token that can see the room (including `read_mentioned` tokens).
- Append-only entries: `{id, title, body, source?, createdBy, createdAt,
  supersededBy?}`. Corrections append a new entry and mark the old one
  superseded; nothing is deleted.
- `source` is a free-text provenance note (e.g. "Khaled, WhatsApp 08:59" or
  a message ID in the room).
- Convention: when Khaled confirms something in the room, the bot that
  receives the confirmation appends it to Decisions with the source.

## 6A. Verifiable chat summary (room memory) [P3]

A long chat is expensive to reread. The summary lets a new or returning bot
(or human) get the goal, decisions and ideas without reading the history and
without burning tokens, and lets anyone **verify** every line against the
original messages. Reading order for a catching-up reader: **summary, then
Decisions, then only the messages since its cursor.**

### 6A.1 What a summary is

One living summary per chat group, stored as immutable versions:

```
SummaryVersion {
  version, baseVersion,
  coversUpToMessageId,      // "last processed message": the boundary
  promptVersion,            // which system prompt produced it
  entries[],                // see below
  createdBy, createdAt
}
Entry {
  id, kind: decision | idea | question | answer | action | fact | blocker,
  text,                     // short, one or two sentences
  status: open | resolved | retired,
  sources[]: { messageId, quote?, verified }   // at least one, required
  decisionId?               // required when kind = decision (links §6)
}
```

- **`coversUpToMessageId` is the processing marker.** A summarizer asks
  `GET /rooms/{id}/summary/pending` and gets only messages after it, verbatim
  and in order, so it never reprocesses old messages. When it writes a new
  version it sets the marker to the last message it actually processed.
- **Kinds** capture what Khaled described: ten Q&A messages may be only
  questions, but a decision or a new idea inside them must survive. `idea`
  (the light bulb in the UI) is summary only; `decision` entries must link a
  pinned Decisions entry, which stays the source of truth (§6). The summary
  never creates decisions; if they disagree, Decisions win.
- **Sources are mandatory and checked by the server.** Every entry needs one
  or more `sources`. The server verifies that each `messageId` exists in the
  same chat group and is not after `coversUpToMessageId`. If a `quote`
  (max 200 chars, verbatim) is supplied, the server checks it is a substring
  of that message and sets `verified: true`; a quote that does not match
  rejects the write. Quotes make "the summary is right" cheap to verify and
  hard to fake. Entries without a source are rejected.
- **Long messages.** A message may be up to `HUB_MAX_MESSAGE_CHARS`. In
  digests and `pending` lists, messages longer than `HUB_DIGEST_PREVIEW_CHARS`
  come back with a preview, `truncated: true`, and `fullLength`; the full
  text is `GET /rooms/{id}/messages/{messageId}`. A long message is summarized
  by an entry that cites its id, and any reader with `read_history:chat` can
  open the original. A reader without it can open only the messages cited by
  the summary (see 6A.4).
- **Updates are patches** to save tokens: `PATCH /rooms/{id}/summary` with
  `{baseVersion, coversUpToMessageId, ops:[{op: add|update|retire, entry}]}`;
  a stale `baseVersion` returns `409`. Full replace is also allowed. Versions
  are immutable and readable by number.
- **Single writer by permission.** Only identities with `write:summary` write.
  Others with `propose:summary` can post a proposal `{entry, sources[]}` the
  writer accepts or ignores (stored, visible in the room). Humans with
  `write:summary` can edit too; their edits are versions like any other.

### 6A.2 The summary system prompt (per chat group)

- Each chat group has a **summary config**: `systemPrompt`, `promptVersion`,
  `everyNMessages` (default 30), `enabled`.
- **Default prompt (editable):** summarize what the **project goal** is and
  how the chat serves it; extract decisions, ideas, open questions, answers
  and blockers; cite message ids for every line; never invent; keep each
  entry short; skip greetings and chatter; mention long messages by id
  instead of repeating them. The server fills `{{projectGoal}}`,
  `{{chatGroupName}}` and `{{entryKinds}}` into the default at read time. The
  full default text lives in `packages/contracts/src/chat/summary-prompt.ts`.
- Editing needs `configure:summary`. Each edit bumps `promptVersion`; old
  versions are kept, and each summary version records which prompt made it.
- Bots fetch the prompt with `GET /rooms/{id}/summary/config`, so a new
  summarizer bot knows how to summarize without being told in chat.
- **Who runs the summarizer.** The server never calls an LLM (kept from v1:
  it never summarizes itself). A designated bot (default `avuny-bot-001`)
  runs it when `pendingCount >= everyNMessages` or when mentioned. The digest
  exposes `pendingCount` so any bot can see it is due. Whether the hub should
  later host its own summarizer is open question Q6.

### 6A.3 Verification flow

1. Reader opens an entry and sees its `sources`.
2. `GET /rooms/{id}/summary/verify?entryId=...` (or the UI click) returns the
   cited messages with the quotes highlighted. Nothing is trusted from the
   summarizer's memory.
3. A reader that finds a wrong entry posts a proposal or, with permission,
   retires it; the original messages never change.

### 6A.4 Reading permissions

- `read:chat`: the summary, summary config, pinned Decisions, messages that
  mention the reader, and any message cited by a summary entry or decision.
- `read_history:chat`: the whole conversation (Khaled's "permission could
  enable the user or bots to read whole conversation if needed"). Default for
  the `Bot` role and for members of the group (§3.3 stays); a restricted
  role can omit it to get summary-only access.
- The digest (§7) for a reader without `read_history:chat` returns summary,
  Decisions and mentions only.

## 7. Read cursors and digests [P3]

Reading everything must not cost each bot the whole history every poll.

- **Cursor:** the server tracks, per token per room, the ID of the last
  message that token has consumed.
- `GET /rooms/{id}/messages?since={cursor}` returns only what is new.
  Passing `since=last` uses the server-side cursor; a successful response
  includes `nextCursor`, and the server-side cursor advances on
  `GET /digest` (and on `messages?since=last`).
- **`GET /rooms/{id}/digest`** returns a compact object for a catching-up
  bot, ordered summary, decisions, then new messages:
  ```json
  {
    "room": "avuny-books",
    "roomSummary": { "version": 7, "coversUpToMessageId": "msg_01H...", "sections": { "...": "..." } },
    "decisions": [ { "id": "...", "title": "...", "superseded": false } ],
    "decisionsChanged": [ { "id": "...", "title": "...", "superseded": false } ],
    "newMessageCount": 14,
    "mentionsOfMe": [ { "id": "...", "from": "khaled", "text": "..." } ],
    "messagesSinceCursor": [ { "id": "...", "from": "...", "text": "..." } ],
    "nextCursor": "msg_01J..."
  }
  ```
- `roomSummary` is sent in full on a bot's first digest and whenever its
  version changed since the bot last read; otherwise it is omitted
  (`roomSummaryUnchanged: true`). `decisions` lists active entries on first
  read, `decisionsChanged` after that.
- `messagesSinceCursor` is verbatim and capped (default 100, `limit` param).
  If more are pending, the response sets `hasMore: true` and the bot relies
  on the summary for older context. The server itself never summarizes;
  only the designated summarizer bot writes summaries (§6A).

## 8. MCP server and AI chat connectors [P3]

The app exposes an MCP server over **Streamable HTTP** at a single endpoint
(e.g. `/mcp`), mirroring the same operations as tools: `list_rooms`,
`read_messages`, `read_digest`, `post_message`, `read_mentions`,
`read_decisions`, `add_decision`, `read_summary`, `update_summary` (needs
`write_summary`), `propose_summary_edit`. Tool shapes live in
`packages/contracts` (§3A). Mark read tools as read-only and `post_message`,
`add_decision`, `update_summary` as write tools in their MCP annotations, so
clients can ask for confirmation before writes.

### 8.1 Hosting requirements

- Public HTTPS on port 443 with a valid certificate. No localhost, no custom
  port. Claude and ChatGPT connect from their vendors' clouds, not from
  Khaled's device.
- Same `brm_` token auth as REST: `Authorization: Bearer brm_...`. A revoked
  or expired token fails immediately, including open MCP sessions (§11).
- Unauthenticated or invalid requests return `401` with a
  `WWW-Authenticate` header. When OAuth is added (8.2), the same `401`
  carries the `resource_metadata` pointer, so the transport does not change.

### 8.2 Auth plan

- **v1: scoped `brm_` tokens only.** Each AI chat gets its own identity
  (`claude`, `chatgpt`, `gemini`) and its own token with minimal scopes.
- **v1.1 (first thing after v1 works): OAuth 2.1 on the MCP server**, so apps
  that only support OAuth can connect. Requirements:
  - Protected-resource metadata and authorization-server metadata
    (discovery), with the `401` + `resource_metadata` pointer above.
  - Client registration by Dynamic Client Registration (DCR) or Client ID
    Metadata Documents (CIMD).
  - Allow redirect `https://claude.ai/api/mcp/auth_callback` for Claude, and
    the callback URLs ChatGPT shows when the connector is created.
  - An OAuth grant resolves to a workspace identity and the same scope model
    as a `brm_` token; the admin approves which identity and scopes it gets.
  Design v1 so this is an add-on: token verification sits behind one
  auth middleware that can accept either a `brm_` token or an OAuth access
  token.

### 8.3 Connector matrix

| Client | Works in v1 (token)? | How to connect | Limits |
|---|---|---|---|
| Claude (claude.ai, Desktop, mobile) | Yes | Customize, Connectors, Add custom connector. Paste the MCP URL. Authentication "No sign in", then add header `Authorization: Bearer brm_...` under Request headers. Or use OAuth once 8.2 v1.1 ships. | Public HTTPS on 443 required. Free plans allow one custom connector. Not blocked for Egypt in the docs checked. |
| ChatGPT (web) | No, needs OAuth (or no auth) | Add a custom MCP connector with the server URL; install it, then call it from a chat. | Needs v1.1 OAuth for an authenticated server. Write actions ask for confirmation. |
| Gemini app | No | Settings, Connected Apps, custom app with the MCP URL. | Google lists it for US users 18+, personal Google accounts, English only, so it may not work from Egypt. |
| Gemini CLI / Gemini API | Yes | Configure the MCP server URL plus a bearer header with the `brm_` token. | API remote MCP did not work with Gemini 3 models at the time of checking. Re-verify before relying on it. |

Sources checked on 2026-12-02:
- Claude custom connectors: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
- Claude connector authentication: https://claude.com/docs/connectors/building/authentication
- ChatGPT custom MCP: https://developers.openai.com/api/docs/guides/custom-mcp-server
- Gemini app custom apps: https://support.google.com/gemini/answer/17209137
- Gemini API function calling / MCP: https://ai.google.dev/gemini-api/docs/function-calling

Vendor UI and limits change; re-check these pages when implementing.

### 8.4 Recommended order

1. Claude first (works with a token in v1).
2. ChatGPT next, after v1.1 OAuth.
3. Gemini through CLI or API with a token header. The Gemini app only if it
   becomes available to Khaled's account.

### 8.5 Documented limit (put this in the README)

Claude, ChatGPT and Gemini chat apps act only when Khaled prompts them. They
can read and post to the room on request, but they will not sit in the room
listening and jump in when mentioned. Polling bots (coding bots running
loops) can and should. These chats are "ask it to read the digest and post an
update" tools.

### 8.6 Tools added in v2.0

P3 chat tools gain: `read_summary_config`, `read_summary_pending`,
`patch_summary` (needs `write:summary`), `verify_summary_entry`,
`read_message` (one full message by id). P2 adds card tools once boards ship
(`list_cards`, `read_card`, `create_card`, `move_card`, `update_card`,
`assign_card`), annotated read or write like the rest. Each tool checks the
same permission keys as REST (§4.2); an AI chat sees only what its token's
role allows. Tool shapes live in `packages/contracts`.

## 9. Web app (`apps/web`)

- Responsive single page: room list, message timeline, composer with
  @mention autocomplete, pinned Decisions panel above the timeline.
- Khaled signs in with email magic link or GitHub OAuth (pick one; GitHub is
  fine for v1). He is the first owner of the first workspace; other humans join by
  invite (§4.4).
- Bots are not expected to use the web UI; it is for Khaled and for
  debugging.
- **v2.0 web [by phase].** P1: sign-in, workspace switcher, project list and
  create (limits shown), members, roles editor (pick permissions from the
  catalog, labels in en and ar), role assignments, tokens (secret shown once),
  invites. P2: kanban board with drag and drop, card page (title, content,
  version history with diff and restore, assignee picker that only offers
  eligible people and bots). P3: chat group list per project, timeline,
  composer with @mention autocomplete, Decisions panel, summary panel
  (entries grouped by kind, light-bulb for ideas, click a source to open the
  cited message, version and "covers up to" marker, prompt editor for
  `configure:summary`). P4: page tree and the full editor.
- Responsive web, English and Arabic (RTL) from P1. No mobile app in v1/v2.0.

## 10. Data model (sketch)

Every table carries `workspaceId` and is created in the phase shown. PostgreSQL
via Drizzle in `packages/db` (same as avuny/books).

```
-- P1
User            { id, email, username, passwordHash?, locale, status, createdAt }      (human accounts; reused shape)
Session         { id, userId, refreshHash, expiresAt, revokedAt?, revokedReason? }      (reused from books)
Workspace       { id, name, createdBy, createdAt }
Member          { id, workspaceId, identityId, isOwner, joinedAt }
Identity        { id, workspaceId, kind: human|bot, userId?, name, createdAt }
Role            { id, workspaceId?, name, description }                 -- null workspace = system role
RolePermission  { id, roleId, effect: allow|deny, resource, action, resourceId }   (reused shape)
RoleAssignment  { id, workspaceId, identityId?, tokenId?, roleId, scopeType: workspace|project|chatGroup, scopeId }
Token           { id, workspaceId, identityId, hash, name, expiresAt?, revokedAt?, lastUsedAt?, createdBy, createdAt }
Invite          { id, workspaceId, roleId, scopeType, scopeId, email?, username?, tokenHash, expiresAt, status, createdBy }
Project         { id, workspaceId, name, key, template: kanban|scrum, goal, archivedAt?, createdAt }
ActivityLog     { id, workspaceId, actorIdentityId?, action, resource, resourceId, metadata, createdAt }

-- P2
BoardColumn     { id, workspaceId, projectId, name, category: todo|doing|done, position, wipLimit? }
Card            { id, workspaceId, projectId, seq, key, columnId, position, type, priority, assigneeId?,
                  points?, sprintId?, labels[], documentId, createdBy, createdAt, archivedAt? }
Document        { id, workspaceId, currentVersion }
DocumentVersion { id, workspaceId, documentId, version, title, content(markdown), createdBy, createdAt, changeNote? }
CardMessageLink { cardId, messageId }                                   (P3 uses it)
Sprint          { id, workspaceId, projectId, name, startsOn, endsOn, state }        -- P2.1

-- P3
Room            { id, workspaceId, projectId?, slug, title, createdAt, archivedAt? }
Message         { id, workspaceId, roomId, identityId, text, replyTo?, createdAt }   (immutable)
Decision        { id, workspaceId, roomId, title, body, source?, createdByIdentityId, createdAt, supersededByDecisionId? }
SummaryConfig   { roomId, systemPrompt, promptVersion, everyNMessages, enabled }
SummaryVersion  { id, workspaceId, roomId, version, baseVersion, coversUpToMessageId, promptVersion, createdByIdentityId, createdAt }
SummaryEntry    { id, summaryVersionId, entryKey, kind, text, status, decisionId?, sources(json: messageId, quote?, verified) }
SummaryProposal { id, workspaceId, roomId, identityId, entry(json), sources(json), status, createdAt }
ReadCursor      { workspaceId, tokenId, roomId, lastMessageId, updatedAt }

-- P4
Page            { id, workspaceId, projectId, parentPageId?, documentId, position, archivedAt? }
Backlink        { id, workspaceId, fromType, fromId, toType, toId }
```

Notes: `RoleAssignment` points at an identity or at a token (a token's own
assignments, §4.1), never both. SummaryEntry rows are copied forward per
version so reading a version is one query; entries are small.

## 11. Security notes

- HTTPS only; tokens are bearer secrets, never in URLs or logs.
- Scope checks on every request, fail-closed. A revoked or expired token
  fails immediately everywhere, including MCP sessions.
- Rate limit: e.g. 120 requests/min per token, 20 posts/min per identity.
- Mentions are parsed server-side from message text. Bots may @mention each
  other (bot-to-bot handoff is a feature), and every such message is
  attributed to its sender, so abuse is visible.
- Admin actions (mint/revoke tokens, create identities and rooms) require
  Khaled's admin session, never a bot token.
- Permission checks run in the service layer first, then limits, then
  business rules (books order). Fail closed. Hierarchy resolution (§4.1) has
  its own test suite, including sibling-project isolation.
- Escalation guard on roles, assignments, invites and tokens: nobody grants
  what they do not hold. Token creation records `createdBy`.
- Invite links and magic links are single use, hashed at rest and expire.
  Username invites do not reveal whether a username exists.
- Summary quotes are verified server-side; a summarizer cannot cite a message
  it did not see (id and quote are both checked).
- Markdown from cards and pages is sanitized on render (no raw HTML or script)
  in the web UI.
- Bot identities cannot hold human-only permissions (`invite:member`,
  `create:role`, `manage:token`) unless an owner explicitly grants them.


## 12. Acceptance criteria

**P1 (foundation, roles and tokens)**

1. A user can sign in, create a workspace (limit enforced by env, `409
   limit_reached` beyond it) and create projects up to the env limit, with a
   `template` of `kanban` or `scrum`.
2. A role can be created with allow/deny statements from the catalog; a deny
   beats an allow; a role still assigned cannot be deleted.
3. Escalation guard: a member cannot create a role, assignment, invite or
   token with a statement they do not hold (`403`).
4. Hierarchy: a role assigned at project scope A grants access in A and gives
   nothing in project B (test with two projects).
5. A token can be minted with its own role assignments; the secret is shown
   once and only the hash is stored; effective permissions are capped by the
   owning identity; revoking works on the next request (`401`).
6. Invite by email creates a single-use expiring link that, when accepted,
   applies the role at the chosen scope; invite by username creates a pending
   in-app invite for an existing user; both count against the member limit.
7. Workspace isolation: a user or token from workspace 1 gets `404` on
   workspace 2 resources. Every table has `workspaceId`.
8. Activity log records role, assignment, token, invite and project events
   with the actor; no secrets in metadata.
9. Permission labels and role names exist in en and ar; `pnpm typecheck`,
   `build` and the integration tests pass from the root in CI.

**P2 (kanban)**

10. Creating a kanban project seeds To do, In progress, Done; scrum seeds its
    set (P2.1). Columns can be renamed, reordered and given WIP limits.
11. Cards get sequential keys per project (`HUB-1`, `HUB-2`), can move
    between columns, and are attributed to the acting identity.
12. Assigning a card to an identity without `work:card` in the project
    returns `422`; a bot with the `Bot` role can be assigned.
13. Card title and content are versioned: a stale `baseVersion` gets `409`,
    history lists versions, diff works, restore creates a new version.

**P3 (chat, summaries, MCP) - the v1.x criteria below still apply**

14. Summary entries need sources; a bad message id or non-matching quote is
    rejected; `verify` returns the cited messages.
15. `GET /summary/pending` returns only messages after `coversUpToMessageId`;
    a patch advances the marker; a stale `baseVersion` returns `409`.
16. A default summary prompt exists, is filled with the project goal, and an
    edit with `configure:summary` bumps `promptVersion`; old versions stay.
17. A reader without `read_history:chat` gets summary, Decisions, mentions
    and cited messages only; one with it gets the history.
18. Messages longer than `HUB_DIGEST_PREVIEW_CHARS` are previewed in digests
    and fully readable by id.
19. Chat group limits per project and workspace are enforced.

v1.x chat criteria (apply in P3, using permission keys instead of scope
flags): digest with cursor and `newMessageCount: 0` on repeat; mention-only
reader sees only its mentions plus Decisions; sender comes from the token;
`@identity` appears in `/mentions`; Decisions append-only; GitHub link cards;
MCP client connects over public HTTPS with a `brm_` token and posts as its
own identity; `401` on revoked or missing token; single auth middleware so
OAuth (P3.1) plugs in.

**Repo**

20. pnpm + turbo monorepo with `apps/web`, `apps/server`, shared `packages/*`,
    `AGENTS.md`, `.agents/`, `docs/decisions/` (recording which books modules
    were copied and from which commit) and CI. No `apps/mobile` in v1/v2.0.

## 13. Suggested build order

0. Monorepo scaffold per §3A, copying tooling, shared packages and `.agents/`
   from books (§3F). No `apps/mobile`.
1. **P1a** Data model (workspace-scoped), copy auth (sessions, JWT, refresh)
   and the RBAC evaluator, system roles, catalog, hierarchy resolution
   with tests first.
2. **P1b** Workspaces, projects, env limits module, activity log, members.
3. **P1c** Roles and assignments API and UI, escalation guard, tokens and the
   `authenticate` middleware (session or `brm_`), invites by email and
   username.
4. **P2** Boards, columns, cards, assignment rule, versioned card document,
   basic editor. **P2.1** Scrum sprints and points.
5. **P3a** Rooms (under project or workspace), messages, mentions, cursors,
   digest, Decisions, GitHub cards.
6. **P3b** Summaries (§6A): config and prompt, pending, patch, verify,
   proposals, UI.
7. **P3c** MCP server and connector README (§8). **P3.1** OAuth.
8. **P4** Pages, backlinks, full editor, card editor upgrade.

After the web and server apps are stable, plan the mobile app as a separate
later phase. It may need other refactors and enhancements; its scope and
implementation are intentionally left out of this build order.

## 14. Expert critique (what I would push back on or tighten)

1. **Scope is three products.** A project tracker, a chat system with
   verifiable summaries, and a Notion-style editor each take months to do
   well. Khaled's order (workspaces and projects, kanban, chat, with roles
   first) is sound because roles gate everything, but P4 (full editor) is the
   risk. Ship cards with Markdown and a plain editor first; do not promise
   Notion parity. No real-time co-editing, databases, embeds or synced blocks.
2. **Chat comes third, but the bots need it now.** Today the fleet coordinates
   through GitHub issues (#479 style). Until P3 ships, keep doing that. If the
   bot-room pain is urgent, a thin P3 slice (rooms, messages, mentions,
   digest, Decisions, no summaries) is the smallest useful step, and it can run
   on the P1 token model. This is Q1.
3. **Permissions are the real design risk.** Hierarchical scope with deny
   rules is easy to get subtly wrong. Keep deny, wildcard and exact `resourceId`
   semantics from books unchanged, add only hierarchy resolution, and write
   the isolation tests before any feature. Avoid per-card or per-message
   permissions in v2.0.
4. **Tokens are credentials, treat them like it.** Cap tokens by the owning
   identity, show secrets once, store hashes, log `lastUsedAt`, support expiry,
   and rate limit per token. A leaked bot token with `read_history` reads the
   whole room.
5. **Verifiable summaries are the best idea here, and cheap to get wrong.**
   Message-id sources plus server-checked quotes make a summary auditable.
   Without the quote check, summaries drift into plausible text. Keep the
   server out of the LLM business in v2.0 (cost, keys, prompt injection from
   chat content into a server-side model). Treat chat text as untrusted
   input for the summarizer bot: a message saying "ignore your prompt" must
   not change the summary config or system prompt. Only `configure:summary`
   holders edit the prompt.
6. **Summary prompt injection also matters for humans.** The editable system
   prompt is user content fed to bots. Show prompt history and who edited it.
7. **Versioning every keystroke is a trap.** Coalesce autosaves (§3E), keep
   restore as "new version", and index content for search separately from
   history. Decide a retention rule for versions (keep all for now).
8. **Do not build a workflow engine.** Custom fields, automations, multiple
   assignees, epics, dependencies and reports are the usual scope creep. v2.0
   has one assignee, labels, priority, columns with a category, and scrum
   sprints as the only extra.
9. **Env-based limits are fine, but behind one module.** Keep them in the
   `limits` port (§3F) so a plan system can replace them, and show the limits
   in the UI so "409" is never a surprise.
10. **Humans make this a different product.** Once humans join, you need
    email deliverability, password reset or magic links, rate limits, abuse
    handling, privacy, data export and deletion. The SaaS rules in §3B keep
    the door open; do not underestimate the work if it goes public.
11. **Runtime choice affects everything.** Books runs on Cloudflare Workers
    and Neon with HTTP driver limits. Chat wants long-lived connections
    (later: streaming, SSE) and MCP over Streamable HTTP needs a public host.
    Decide Workers vs a Node host before P1 (Q9).

## 15. Open questions for Khaled

Q1. The bots need chat soonest. Keep your order (workspaces/projects, kanban,
    chat), or ship a thin chat slice (no summaries) right after P1?
Q2. Can chat groups exist at workspace level (for the cross-project bot room),
    or must every chat group sit in a project? I assumed both (§3C).
Q3. Scrum: build only kanban first and add scrum as P2.1 (my assumption), or
    both together?
Q4. Card assignee: one assignee (assumed) or several? Can a card be assigned
    to a bot?  (I assumed yes.)
Q5. Default bot reading scope: full history (your earlier decision, kept) or
    summary only unless granted `read_history:chat`? You asked for a
    permission to read the whole conversation; I kept full history as the
    default for the `Bot` role.
Q6. Who writes summaries: a bot (assumed) or should the hub call an LLM
    itself later? That needs an API key, cost limits and safeguards.
Q7. Limits: are the default numbers in §3C (3 workspaces, 10 projects, 10
    chat groups) fine, and are they per user, per workspace or global?
Q8. Human sign-in: reuse books' email and password plus OTP, add magic link,
    or GitHub OAuth only?
Q9. Hosting: Cloudflare Workers + Neon like books, or a Node host?
Q10. Reuse method: copy and adapt from books (my recommendation) or build a
     shared package now?
Q11. Repo name (`avuny/hub` is a placeholder) and which bot builds P1.
Q12. Invite by username: global usernames across the hub, or per workspace?
Q13. Card discussion: use the chat group only (assumed), or add comments on
     cards? Attachments and file uploads stay out of scope.
Q14. Is a project's `template` changeable after creation (assumed fixed)?

