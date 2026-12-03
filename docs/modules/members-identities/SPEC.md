# Members and identities: module spec

> One row per human or bot per workspace. "Identity" in the spec, API and docs means this member row (ADR 0006, to be written by the #6 bot).

| | |
|---|---|
| Version | 1.0 · 2026-12-03 |
| Status | planned |
| Phase | P1 |
| Issue | #6 (table), #10 (API) |
| Hub spec | docs/spec/HUB-SPEC.md sections 3.1, 4.1, 4.3, 4.5, 11, 12 items 3, 7 |
| Registry keys | `read:member`, `invite:member`, `delete:member`; events `member.invited`, `member.removed` |
| Core-shaped | yes (`apps/server/src/core/members/`, table `core_tenant_members`) |
| Depends on | workspaces (tenant), auth (permission service), roles, role-assignments (cleanup on removal), tokens and invites (revoke on removal, through their services) |

## 0. Reading order
`AGENTS.md`, [P1-CONVENTIONS.md](../P1-CONVENTIONS.md), this file sections 1 to 6.

## 1. Goals and non-goals
Goals: represent humans and bots uniformly as members of one workspace; list them; create bot identities; remove members cleanly; guarantee the workspace keeps its owner.
Non-goals: inviting humans (invites module), profile edit, bot rename, ownership transfer, per-member settings, member groups.

## 2. Domain model and boundaries
`core_tenant_members` is the identity. Role assignments and tokens point at `member_id`. Attribution everywhere (activity log, later messages and cards) uses `member_id`. The members module owns the table and exposes `createOwnerMember` (used by workspaces), `createHumanMember` (used by invites accept) and `get/listActive`. It reaches other modules only through their services: on removal it calls `roleAssignments.deleteAllForMember`, `tokens.revokeAllForMember` and `invites.revokePendingCreatedBy`.

## 3. Lifecycle and status model
`active` to `removed` (soft, `removed_at` set). A removed human can be re-invited: the same row is reactivated (keeps `id` so past attribution stays valid). A removed bot cannot be reactivated; create a new bot (its name stays reserved, see R4).

## 4. Business rules
- R1. `kind` is `human` or `bot`. Human rows have `user_id` and `name` equal to the user's username. Bot rows have no `user_id`.
- R2. `name` is the member's handle: `^[a-z0-9-]{3,32}$`, lowercase. It is unique in the workspace across all rows (including removed ones), because later features address members as `@name`.
- R3. Create bot: `invite:member` at tenant scope, then limit `members_per_workspace` against active members plus pending invites (bots count; decision M2), then the name rule. Response is the new identity. The bot has **no** roles and no tokens until someone assigns them. (The `Bot` system role is applied by assigning it through role-assignments.)
- R4. A bot name that equals a username of a human who later joins makes that join fail with `409 member_name_taken` (see decision M3). The error tells the inviter to ask an owner to use another bot name.
- R5. Only humans can be owners. `is_owner` is set only by `createOwnerMember` when a workspace is created. No endpoint changes it in P1.
- R6. Remove member: `delete:member` at tenant scope. Removing an owner is refused with `409 last_owner` (the only owner is the creator and ownership transfer does not exist yet). Removing oneself is allowed for non-owners. Removing a member does, in one transaction: set `status removed` and `removed_at`; delete all their role assignments; revoke all their tokens; revoke pending invites they created (status `revoked`); write `member.removed`. Cache invalidation follows.
- R7. List needs `read:member`. Default returns active members only; `includeRemoved=true` adds removed ones for users who also hold `delete:member`.
- R8. Email visibility: a member item includes `email` only for the caller's own row and for callers holding `invite:member` (decision M1). Bots have no email.
- R9. A removed member's past activity rows stay and keep the member id; `actorName` shows the stored name.
- R10. Bot restrictions (spec section 11): bots never hold `invite:member`, `create:role`, `manage:token` unless an owner explicitly grants it. Enforced where roles are assigned (role-assignments R9) and where tokens are minted (tokens R6), not here.
- R11. Another workspace's member id is `404 member_not_found`.

## 5. Database
`core_tenant_members`
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| tenant_id | uuid not null fk core_tenants | index |
| kind | text not null | check in (`human`,`bot`) |
| user_id | uuid null fk core_users | not null when kind is human; unique `(tenant_id, user_id)` where not null |
| name | text not null | check `^[a-z0-9-]{3,32}$`; unique `(tenant_id, name)` |
| is_owner | boolean not null default false | |
| status | text not null default `active` | check in (`active`,`removed`) |
| joined_at | timestamptz not null | |
| removed_at | timestamptz null | |
| created_by_member_id | uuid null fk self | null for the first owner and for invite accepts |
Checks: `(kind = 'human') = (user_id is not null)`; `is_owner` implies `kind = 'human'`. Index `(tenant_id, status)`.

## 6. Contracts and API
Schemas in `packages/contracts/src/members/`: `IdentitySchema { id, kind, name, isOwner, status, joinedAt, userId?, username?, email? }`, `CreateBotBodySchema { kind: "bot", name }`. Errors: `member_not_found` 404, `member_name_taken` 409, `last_owner` 409, `limit_reached` 409.

| Method and path | Permission | Body | Success | Errors |
|---|---|---|---|---|
| `GET /workspaces/{wid}/identities` [listIdentities] | `read:member` | query `kind?`, `includeRemoved?` | 200 `{ items: Identity[] }` | 401, 403, 404 |
| `POST /workspaces/{wid}/identities` [createBotIdentity] | `invite:member` | `{ kind: "bot", name }` | 201 `Identity` | 401, 403, 404, 409, 422 (`kind: "human"` gives 422: humans join by invite) |
| `DELETE /workspaces/{wid}/identities/{id}` [removeIdentity] | `delete:member` | none | 200 `{ ok: true }` | 401, 403, 404, 409 `last_owner` |

`DELETE` is not in spec 4.3 (it lists GET and POST only); the registry has `delete:member` and issue #10 and #15 need removal, so it is added here (decision C2).

## 7. Permissions, events and limits
Permissions exist. System role grants today: Member and Viewer have `read:member`; Administrator everything. Events: bot creation writes `member.invited` with `{ kind: "bot", name }` (reusing the registered event, decision M4); removal writes `member.removed` with `{ kind, name }`. Limit `members_per_workspace` (50). Register its usage provider (active members plus pending invites; pending count comes from the invites service).

## 8. UI
Issue #15. Members page: table with name, kind badge (human or bot), owner badge, joined date, role chips (from role-assignments), remove action (disabled with tooltip for the owner). "Add bot" dialog: name with the handle rule and `dir="ltr"`. Shows "N of M members". Copy keys: `member.list.title`, `member.kind.human`, `member.kind.bot`, `member.owner`, `member.bot.create.title`, `member.remove.confirm` (warns: roles and tokens are removed), `member.errors.last_owner`, `member.errors.member_name_taken`. States: empty (only the owner), loading, 403 hidden page (sidebar item hidden without `read:member`).

## 9. Acceptance criteria
- AC1. Creating a workspace creates the owner member with `is_owner true`, `kind human`, `name` = username (R1, R5).
- AC2. Create bot returns an identity with no roles and no tokens; unique name in the workspace, including a removed member's name; invalid names give 422 (R2, R3).
- AC3. Member limit: active plus pending invites at the limit gives 409 `limit_reached` (R3, spec 12.6 member count).
- AC4. Create bot needs `invite:member`: Member role gets 403 (R3).
- AC5. Remove member deletes their assignments, revokes their tokens (next request 401) and their pending invites, and writes `member.removed` (R6).
- AC6. Removing the owner gives 409 `last_owner` (R6).
- AC7. Another workspace's member id gives 404 on delete; list never returns other workspaces' members (R11, spec 12.7).
- AC8. Email appears only for self and for `invite:member` holders (R8).
- AC9. Re-inviting a removed human reactivates the same member row (R2 plus invites AC).
- AC10. Table check: `kind = human` requires `user_id`, a bot cannot be owner (DB constraints test).

## 10. Open decisions
| ID | Decision | Default | Status |
|---|---|---|---|
| M1 | Who sees member emails | self and `invite:member` holders only | open |
| M2 | Bots count toward `HUB_MAX_MEMBERS_PER_WORKSPACE` | yes | open (owner; spec silent) |
| M3 | Bot name equals a later human's username | join fails with `member_name_taken` | open; rename endpoint can follow |
| M4 | Bot creation reuses the `member.invited` event | yes (no new event) | open |
| M5 | Ownership transfer or a second owner | not in P1 | open (owner) |
