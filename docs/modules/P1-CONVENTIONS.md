# P1 conventions (shared by the P1 module specs)

Read this once, then the module SPEC. The eight P1 module specs (auth, workspaces, projects, members-identities, roles, role-assignments, tokens, invites) refer to this file instead of repeating it. Source: `AGENTS.md`, `.agents/rules/`, `docs/spec/HUB-SPEC.md` (sections 3B, 3C, 4, 5.1, 10, 11, 12), `docs/spec/DECISIONS-SINCE-V2.0.md`, issues #6 to #15. Where this file adds a detail the sources do not give, it says "default" and the item is listed in [P1-OPEN-DECISIONS.md](./P1-OPEN-DECISIONS.md).

## 1. Build order and who builds what

| Order | Issue | Module docs | Bot lane |
|---|---|---|---|
| 0 | #17 host ports and adapters | host-ports (not covered here) | 008 |
| 1 | #6 data model, seed | members-identities (tables), all `core_*` tables | 008 |
| 2 | #7 sign-in | auth | 008 |
| 3 | #8 authenticate, permission service, activity log port | auth (section "Authorization core") | 008 |
| 4 | #9 workspaces and projects | workspaces, projects | 009 |
| 4 | #10 roles, assignments, members | roles, role-assignments, members-identities | 008 |
| 5 | #11 tokens | tokens | 008 |
| 5 | #12 invites | invites | 008 |
| web | #13 foundation, #14 sign-in/workspaces/projects, #15 members/roles/tokens/invites/activity | UI section of each module | 009 |

Do not start a module before its "Depends on" modules are merged to `dev`. If you are blocked, post on Fleet Sync (#4) and work on something unblocked.

## 2. Where code goes (P1)

Follows `docs/templates/MODULE-LAYOUT.md`. Names below are the convention for all P1 modules.

| Module | Server code | Tables | Contracts |
|---|---|---|---|
| auth | `apps/server/src/core/auth/` | `core_users`, `core_sessions`, `core_magic_links` | `packages/contracts/src/auth/` |
| authorization core (part of auth) | `apps/server/src/core/permissions/`, `apps/server/src/core/activity/` | `core_activity_log` | `packages/contracts/src/core/rbac/` (exists) |
| workspaces | `apps/server/src/core/tenants/` | `core_tenants` | `packages/contracts/src/workspaces/` |
| members-identities | `apps/server/src/core/members/` | `core_tenant_members` | `packages/contracts/src/members/` |
| roles | `apps/server/src/core/roles/` | `core_roles`, `core_role_permissions` | `packages/contracts/src/roles/` |
| role-assignments | `apps/server/src/core/role-assignments/` | `core_role_assignments` | `packages/contracts/src/role-assignments/` |
| invites | `apps/server/src/core/invites/` | `core_invitations` | `packages/contracts/src/invites/` |
| projects | `apps/server/src/modules/projects/` | `hub_projects` | `packages/contracts/src/hub/projects/` |
| tokens | `apps/server/src/modules/tokens/` (strategy plugs into `core/auth`) | `hub_tokens` | `packages/contracts/src/hub/tokens/` |

Per module folder: `<name>.service.ts` (Result, ports as deps), `<name>.repository.ts` (interface), `<name>.errors.ts` (error codes), `<name>.error-map.ts`, `<name>.routes.ts` (`createXRoutes(deps)`), `deps.ts`, tests beside the code (`*.test.ts` unit, `*.int.test.ts` routes). Web: `apps/web/src/hub/features/<name>/` for Hub screens, `apps/web/src/shell/` for core-shaped screens (members, roles, invitations, tokens, auth, settings: they take data and callbacks and carry no Hub words).

**Core code and the database.** `pnpm check:core` forbids `@avuny/hub-db` imports inside any `core/` folder, but core tables live in `packages/db`. Default: the service and the repository *interface* live in `core/<name>/`; the Drizzle implementation lives in `apps/server/src/repositories/<name>.repository.drizzle.ts` (not a core folder, may import `@avuny/hub-db`) and is wired in `deps.ts`. Bot-008 owns this call: confirm on Fleet Sync before the first core service lands (decision C3).

## 3. Request context and principals

```ts
type Principal =
  | { kind: "session"; userId: string; sessionId: string }
  | { kind: "token"; tokenId: string; tenantId: string; memberId: string }

type TenantContext = {            // resolved for routes under /workspaces/{wid}
  tenantId: string
  memberId: string                // the acting identity (human or bot)
  memberKind: "human" | "bot"
  isOwner: boolean                // implicit full access. NEVER true for a token principal
  via: "session" | "token"
  tokenId?: string
}
```

- Routes under `/api/v1/workspaces/{wid}/...` need a `TenantContext`. Routes such as `GET/POST /workspaces`, `/auth/*`, `/me/invites` need only a session principal (a token on those returns `403 session_required`, except `GET /workspaces`, see workspaces SPEC).
- Resolve order: authenticate credential, then find the **active** member of `{wid}` for that user (session) or check `token.tenant_id == wid` (token). No match: `404 workspace_not_found`. Never 403 for another tenant (rule 6).
- Attribution (actor in the activity log, `created_by`) is always `ctx.memberId`, never a request field.

## 4. Service pattern

```ts
// one object argument, Result return (rule 8)
async createProject({ ctx, input }: { ctx: TenantContext; input: CreateProjectBody }): Promise<Result<Project, ProjectError>>
```

Order inside every mutating service: (1) permission, (2) limits, (3) business rules, (4) write plus activity entry in **one** `Db.transaction`, (5) invalidate the permission cache for affected members after commit. Read services do (1) then query. Fail closed: if the permission cannot be evaluated, deny.

Permission call: `permissions.require({ ctx, key: "create:project", chain })`, where `chain` is built from the resource: tenant only `[{type:"tenant",id:tenantId}]`; a project `[{type:"project",id},{type:"tenant",id:tenantId}]`. Collection checks (list, create) use the tenant-only chain.

## 5. HTTP conventions

- Base `/api/v1`. Bodies are JSON. Responses are the plain object (no envelope), lists are `{ items: [...] }` (plus `nextCursor` where paginated). `operationId` camelCase, unique.
- Errors: `{ "error": "<snake_case>", "message": "<english text>" }`. `limit_reached` also has `limit` and `max`.
- Shared codes: `unauthenticated` 401, `forbidden` 403, `session_required` 403, `workspace_not_found` 404, `not_found` 404, `validation_failed` 422 (zod failure), `limit_reached` 409, `rate_limited` 429 (with `Retry-After`).
- Each module adds its own codes in `<mod>/errors.ts`; each code also appears in the route `responses`, the error map and both locale files (`errors.<code>`).
- Ids are uuid (`defaultRandom`, as `core_tenants`). Timestamps are `timestamptz`, ISO 8601 UTC strings in JSON. Every table: `id`, `tenant_id`, `created_at` (and `updated_at` when rows change).
- Unpaginated lists are fine in P1 because limits bound them (members 50, projects 10). Only the activity log is paginated (cursor).

## 6. Activity log

Port: `ActivityLog.record({ tx, tenantId, actorMemberId | null, action, resourceId, metadata })` (core, `apps/server/src/core/activity/`). `action` must be a registry event (unknown throws, see issue #8). Written in the same transaction as the change. Metadata is a small JSON object of ids and non-secret fields (names, scope, role id). Never put tokens, hashes, links, emails of other people or passwords in it. System actions (job sweeps) have a null actor. The `activity-log` and `limits` module stubs stay as they are until their own issues; the port shape above is what P1 modules rely on.

## 7. Limits

`Limits.check(key, current)` returns the 409 body or null (exists in `apps/server/src/core/limits`). Keys used in P1: `workspaces_per_user`, `projects_per_workspace`, `members_per_workspace`, `tokens_per_identity`. A module that owns a counted thing registers a usage provider so `GET /workspaces/{wid}/limits` can list `used` without importing that module: `limitUsage.register({ key, used: (tenantId) => Promise<number> })` (interface in `core/limits`, registrations in `deps.ts`).

## 8. Permission service (summary; full text in the auth SPEC)

`PermissionService` loads a member's role assignments (workspace, project, chat group scopes), expands roles to statements, then calls `evaluateInHierarchy` (`packages/contracts/src/core/rbac/hierarchy.ts`). Owner short-circuits. A token principal passes only if **both** the token's own assignments and the owning member's current permissions allow the same request. Escalation guard is scope-aware (`assertGrantsAll`).

## 9. Registry, i18n, events lock

- All module text through the registry and `packages/contracts/src/<mod>/locales/{en,ar}.json`, same keys, single-brace placeholders, parity test.
- Events already in the registry cover P1, with one addition: `invite.declined` (invites module). Run `UPDATE_EVENTS_LOCK=1 pnpm --filter @avuny/hub-contracts test` and commit `events.lock.json`.
- Removing or renaming a permission or event is never needed in P1. If you think it is, stop and ask on Fleet Sync.

## 10. Test conventions

- Unit: `*.test.ts`, fakes for ports (`Db`, `Clock`, `RateLimiter`, `EmailSender`, `Limits`, `ActivityLog`). Cite SPEC rule ids in test names, for example `it("R3: key is unique per workspace")`.
- Route integration: `*.int.test.ts` on the real test DB, one fresh tenant per test (helpers `createTestTenant()`, `createTestMember()` from #6; extend them, do not copy them).
- Isolation tests (other tenant, sibling project, scoped role) are written **before** the feature code for any permission work (rule 16).
- Every endpoint test covers: 401, 403, 404 other tenant, 422, 409 where relevant, happy path, activity row.
- Time and randomness come from ports (`Clock`, `Random`) so expiry tests do not sleep.

## 11. Definition of done (every P1 module)

`pnpm typecheck && pnpm lint && pnpm test && pnpm check:core && pnpm test:int` green; TEST-PLAN checklist ticked with evidence in PROGRESS; registry row updated in `docs/features/REGISTRY.md`; ADR 0005 updated for any books copy; screenshots for screens (360 px and 1280 px, en and ar).
