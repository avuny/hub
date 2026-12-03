# Projects: module spec

> Projects inside a workspace: create, list, read, update, archive. A project is also a permission scope.

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | planned |
| Phase | P1 |
| Issue | #9 |
| Hub spec | docs/spec/HUB-SPEC.md sections 3C, 5.1, 12 items 1, 4, 7, 8 |
| Registry keys | `read:project`, `create:project`, `update:project`, `archive:project`; events `project.created`, `project.updated`, `project.archived`; scope type `project` (parent tenant) |
| Core-shaped | no (`apps/server/src/modules/projects/`, table `hub_projects`) |
| Depends on | workspaces, auth (permission service, scope resolver registry), limits port |

## 0. Reading order
`AGENTS.md`, [P1-CONVENTIONS.md](../P1-CONVENTIONS.md), the workspaces SPEC (the reference pattern), this file sections 1 to 6.

## 1. Goals and non-goals
Goals: create projects up to the limit with a fixed template, list the ones the caller may read, rename and edit the goal, archive. Provide the `project` scope so roles can be assigned per project and sibling projects stay isolated.
Non-goals: boards, columns, cards (P2), chat groups (P1.5), unarchive, delete, changing the template or key, project membership lists (membership comes from role assignments).

## 2. Domain model and boundaries
Owns `hub_projects` and the `project` scope resolver (`exists`, `chain` = `[project, tenant]`). Never reads role tables itself: list filtering calls `permissions.can` per project (at most 10 projects by default, so N is small). Later modules (board seeding in P2, chat groups in P1.5) hook in through service calls added in their own issues, not through this module in P1. Cards will use the project key.

## 3. Lifecycle and status model
`active` (archived_at null) to `archived` (archived_at set). One way only in P1. Archived projects stay readable by id and keep their role assignments, but cannot be edited.

## 4. Business rules
- R1. `name` trimmed, 1 to 80 characters. `goal` trimmed, 0 to 500 characters, default empty. `template` is `kanban` or `scrum`, fixed after creation (Q14).
- R2. `key` matches `^[A-Z][A-Z0-9]{1,9}$`, unique per workspace **including archived projects** (card numbers like `HUB-12` must never be reused). The key cannot be changed.
- R3. Create service order: `create:project` at tenant scope, then limit `projects_per_workspace` against the number of **non-archived** projects (decision P1), then key uniqueness (`409 project_key_taken`, also enforced by the unique index to survive races).
- R4. The creator gets no extra role assignment. Whoever can create a project already holds `create:project` at tenant scope and (per the system roles) `read:project` there.
- R5. List `GET /workspaces/{wid}/projects`: returns projects the caller may read. For each project check `read:project` with chain `[project, tenant]`; a member with only a project-scoped role sees only that project (isolation). Query `includeArchived=true` adds archived ones; default excludes them. Order: `created_at` descending.
- R6. Read by id: needs `read:project` with chain `[project, tenant]`. Not found, other workspace, or no permission to read: `404 project_not_found` (do not reveal existence; a 403 would).
- R7. Update: `update:project`, chain `[project, tenant]`, only `name` and `goal`. A body with `template` or `key` is `422 validation_failed` (strict schema). Archived project: `409 project_archived`.
- R8. Archive: `archive:project`, chain `[project, tenant]`, sets `archived_at`, writes `project.archived`. Already archived: `409 project_archived`.
- R9. A project id from workspace 1 used under `/workspaces/{wid2}/projects/{pid}` is `404 project_not_found`.
- R10. Activity metadata: create `{ key, template }`; update `{ fields: [..] }`; archive `{ key }`. Project name text is allowed in metadata, never anything secret.
- R11. Template seeding (columns) is P2: this module only stores the template.

## 5. Database
`hub_projects` (`packages/db/src/schema/hub/projects.ts`)
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| tenant_id | uuid not null fk core_tenants | index |
| name | text not null | |
| key | text not null | unique `(tenant_id, key)` |
| template | text not null | check in (`kanban`,`scrum`) |
| goal | text not null default `''` | |
| created_by_member_id | uuid not null fk core_tenant_members | |
| archived_at | timestamptz null | index `(tenant_id, archived_at)` |
| created_at, updated_at | timestamptz | |

## 6. Contracts and API
Schemas in `packages/contracts/src/hub/projects/`: `ProjectSchema { id, name, key, template, goal, archivedAt, createdAt, updatedAt }`, `CreateProjectBodySchema { name, key, template, goal? }`, `UpdateProjectBodySchema { name?, goal? }` (strict, at least one field). Errors: `project_not_found` 404, `project_key_taken` 409, `project_archived` 409, `limit_reached` 409.

| Method and path | Permission (chain) | Body | Success | Errors |
|---|---|---|---|---|
| `GET /workspaces/{wid}/projects` [listProjects] | `read:project` per project | query `includeArchived?` | 200 `{ items: Project[] }` | 401, 404 workspace |
| `POST /workspaces/{wid}/projects` [createProject] | `create:project` (tenant) | `CreateProjectBody` | 201 `Project` | 401, 403, 404, 409, 422 |
| `GET /workspaces/{wid}/projects/{pid}` [getProject] | `read:project` | none | 200 `Project` | 401, 404 |
| `PATCH /workspaces/{wid}/projects/{pid}` [updateProject] | `update:project` | `UpdateProjectBody` | 200 `Project` | 401, 403, 404, 409, 422 |
| `POST /workspaces/{wid}/projects/{pid}/archive` [archiveProject] | `archive:project` | none | 200 `Project` | 401, 403, 404, 409 |

The spec writes `/projects/{pid}` without the workspace; the issue keeps everything workspace-scoped, so use the paths above (decision C1). Note: 403 vs 404 for update/archive: a caller who can read the project but lacks `update:project` gets 403; a caller who cannot read it gets 404.

## 7. Permissions, events and limits
Permissions and events already exist in the registry. System role grants today: Member has `read`, `create`, `update` on project (no `archive:project`); Viewer has `read:project`; Administrator everything. Decision P2 asks whether Member should get `archive:project`; default leave as is. Limit `projects_per_workspace` (10). Register the `projects_per_workspace` usage provider and the `project` scope resolver in `deps.ts`.

## 8. UI
Issue #14. Project list page (cards or table), create dialog (name, key with auto-suggest from the name in uppercase, template radio kanban or scrum with a one-line description, goal textarea), archive action with confirm dialog, "N of M projects" from `GET /workspaces/{wid}/limits`, empty state with a create button (only if `create:project`). Sidebar entry `/projects` already declared in the registry. Copy keys: `project.create.title`, `project.create.keyHint`, `project.template.kanban`, `project.template.scrum`, `project.limit.reached`, `project.archive.confirm`, `project.errors.project_key_taken`, `project.errors.project_archived`. Key input is `dir="ltr"` uppercase. States: empty, loading, limit reached (create disabled with explanation), archived badge.

## 9. Acceptance criteria
- AC1. Create up to the env limit, the next gives 409 `limit_reached` with `limit` and `max`; archiving one frees a slot (R3, spec 12.1).
- AC2. Duplicate key in the same workspace gives 409 `project_key_taken`, also for an archived project; the same key in another workspace works (R2).
- AC3. Invalid key, name length, template, extra fields give 422 (R1, R7).
- AC4. Sibling isolation: a role assigned at project A scope lets the member read and update A and get 404 for B, and list shows only A (R5, R6, spec 12.4).
- AC5. Other workspace's project id gives 404 for get, patch and archive (R9, spec 12.7).
- AC6. Update archived gives 409; archive twice gives 409; archived project is excluded from the default list and still readable by id (R5, R7, R8).
- AC7. `template` and `key` cannot be changed through PATCH (R2, R7).
- AC8. Activity rows `project.created`, `project.updated`, `project.archived` with actor and the metadata in R10 (spec 12.8).
- AC9. Viewer cannot create (403), Member can create and update but not archive (403) (R3, section 7).

## 10. Open decisions
| ID | Decision | Default | Status |
|---|---|---|---|
| P1 | Archived projects do not count toward `projects_per_workspace`; their key stays reserved | as written | open (owner; spec silent) |
| P2 | Member system role gets `archive:project` | no | open |
| P3 | Unarchive | not in P1 | open |
| P4 | Key format (2 to 10 uppercase letters or digits, starts with a letter) | as written | open (matches issue #9) |
