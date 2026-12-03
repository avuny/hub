/**
 * Core-shaped tables. Rules (core plan section 6, .agents/rules/05-core-boundary.md):
 *  - the table name starts with `core_`,
 *  - the tenant is called `tenant` here; the product calls it "workspace" in the UI and API,
 *  - product tables reference these by foreign key and never alter them.
 *
 * P1a identity and access model (issue #6, hub spec 3B/3C/4.1, ADR 0006):
 * users, sessions, tenants, members, roles, role permissions, role assignments,
 * invitations and the activity log. `core_users` and `core_sessions` are global;
 * every other table carries `tenant_id`.
 *
 * Note: `core_role_assignments.token_id` points at `hub_tokens` by value only, with no
 * database foreign key. Core tables never depend on product tables; the xor check below
 * still guarantees exactly one of member/token is set (see ADR 0006).
 */
import { sql } from "drizzle-orm"
import { boolean, check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core"

const id = () => uuid("id").primaryKey().defaultRandom()
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
const tenantId = (name = "tenant_id") =>
  uuid(name)
    .notNull()
    .references(() => coreTenants.id, { onDelete: "cascade" })

export const coreUsers = pgTable(
  "core_users",
  {
    id: id(),
    email: text("email").notNull(),
    username: text("username").notNull(),
    locale: text("locale").notNull().default("en"),
    status: text("status").notNull().default("active"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("core_users_email_key").on(sql`lower(${t.email})`),
    uniqueIndex("core_users_username_key").on(sql`lower(${t.username})`),
    check("core_users_username_format", sql`${t.username} ~ '^[a-z0-9-]{3,32}$'`),
    check("core_users_status_check", sql`${t.status} in ('active', 'suspended', 'deleted')`),
  ],
)

export const coreSessions = pgTable(
  "core_sessions",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => coreUsers.id, { onDelete: "cascade" }),
    refreshHash: text("refresh_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    revokedReason: text("revoked_reason"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("core_sessions_refresh_hash_key").on(t.refreshHash),
    index("core_sessions_user_id_idx").on(t.userId),
  ],
)

export const coreTenants = pgTable("core_tenants", {
  id: id(),
  name: text("name").notNull(),
  createdBy: uuid("created_by"),
  createdAt: createdAt(),
})

export const coreTenantMembers = pgTable(
  "core_tenant_members",
  {
    id: id(),
    tenantId: tenantId(),
    kind: text("kind").notNull(),
    // RESTRICT: a human member must keep its user (check below); users are soft-deleted via status.
    userId: uuid("user_id").references(() => coreUsers.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    isOwner: boolean("is_owner").notNull().default(false),
    status: text("status").notNull().default("active"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("core_tenant_members_tenant_id_idx").on(t.tenantId),
    index("core_tenant_members_user_id_idx").on(t.userId),
    check("core_tenant_members_kind_check", sql`${t.kind} in ('human', 'bot')`),
    check("core_tenant_members_user_check", sql`${t.kind} = 'bot' or ${t.userId} is not null`),
    check("core_tenant_members_status_check", sql`${t.status} in ('active', 'suspended', 'removed')`),
  ],
)

export const coreRoles = pgTable(
  "core_roles",
  {
    id: id(),
    /** NULL means a system role, seeded from the contracts registry. */
    tenantId: uuid("tenant_id").references(() => coreTenants.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    name: text("name").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("core_roles_tenant_key_key").on(t.tenantId, t.key),
    uniqueIndex("core_roles_system_key_key").on(t.key).where(sql`${t.tenantId} is null`),
    index("core_roles_tenant_id_idx").on(t.tenantId),
  ],
)

export const coreRolePermissions = pgTable(
  "core_role_permissions",
  {
    id: id(),
    roleId: uuid("role_id")
      .notNull()
      .references(() => coreRoles.id, { onDelete: "cascade" }),
    effect: text("effect").notNull().default("allow"),
    resource: text("resource").notNull(),
    action: text("action").notNull(),
    resourceId: text("resource_id").notNull().default("*"),
    createdAt: createdAt(),
  },
  (t) => [
    index("core_role_permissions_role_id_idx").on(t.roleId),
    uniqueIndex("core_role_permissions_role_grant_key").on(t.roleId, t.effect, t.resource, t.action, t.resourceId),
    check("core_role_permissions_effect_check", sql`${t.effect} in ('allow', 'deny')`),
  ],
)

export const coreRoleAssignments = pgTable(
  "core_role_assignments",
  {
    id: id(),
    tenantId: tenantId(),
    memberId: uuid("member_id").references(() => coreTenantMembers.id, { onDelete: "cascade" }),
    /** Value reference to hub_tokens.id; no FK because core never depends on product tables. */
    tokenId: uuid("token_id"),
    roleId: uuid("role_id")
      .notNull()
      .references(() => coreRoles.id, { onDelete: "cascade" }),
    scopeType: text("scope_type").notNull().default("tenant"),
    scopeId: text("scope_id"),
    createdAt: createdAt(),
  },
  (t) => [
    index("core_role_assignments_tenant_id_idx").on(t.tenantId),
    index("core_role_assignments_member_id_idx").on(t.memberId),
    index("core_role_assignments_token_id_idx").on(t.tokenId),
    check(
      "core_role_assignments_member_xor_token",
      sql`(${t.memberId} is null) <> (${t.tokenId} is null)`,
    ),
  ],
)

export const coreInvitations = pgTable(
  "core_invitations",
  {
    id: id(),
    tenantId: tenantId(),
    roleId: uuid("role_id")
      .notNull()
      .references(() => coreRoles.id, { onDelete: "cascade" }),
    scopeType: text("scope_type").notNull().default("tenant"),
    scopeId: text("scope_id"),
    email: text("email"),
    username: text("username"),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    status: text("status").notNull().default("pending"),
    createdBy: uuid("created_by").references(() => coreTenantMembers.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("core_invitations_tenant_id_idx").on(t.tenantId),
    uniqueIndex("core_invitations_token_hash_key").on(t.tokenHash),
    check("core_invitations_status_check", sql`${t.status} in ('pending', 'accepted', 'revoked', 'expired')`),
  ],
)

export const coreActivityLog = pgTable(
  "core_activity_log",
  {
    id: id(),
    tenantId: tenantId(),
    actorId: uuid("actor_id"),
    action: text("action").notNull(),
    resourceId: text("resource_id"),
    metadata: jsonb("metadata"),
    createdAt: createdAt(),
  },
  (t) => [
    index("core_activity_log_tenant_id_idx").on(t.tenantId),
    index("core_activity_log_action_idx").on(t.tenantId, t.action),
  ],
)
