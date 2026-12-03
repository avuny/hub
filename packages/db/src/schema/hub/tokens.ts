/**
 * Hub product tables (issue #6, hub spec 3C/4.3). Rules:
 *  - the table name starts with `hub_`,
 *  - every table carries `tenant_id`,
 *  - product tables reference core tables by foreign key and never alter them.
 * Access tokens belong to a tenant member (human or bot) and are stored hashed.
 */
import { index, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core"
import { coreTenantMembers, coreTenants } from "../core.js"

export const hubTokens = pgTable(
  "hub_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => coreTenants.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => coreTenantMembers.id, { onDelete: "cascade" }),
    hash: text("hash").notNull(),
    name: text("name").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    createdBy: uuid("created_by").references(() => coreTenantMembers.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("hub_tokens_tenant_id_idx").on(t.tenantId),
    index("hub_tokens_member_id_idx").on(t.memberId),
    uniqueIndex("hub_tokens_hash_key").on(t.hash),
  ],
)
