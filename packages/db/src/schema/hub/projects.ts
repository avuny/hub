/**
 * Hub product tables (issue #6, hub spec 3C/5.1). Rules:
 *  - the table name starts with `hub_`,
 *  - every table carries `tenant_id`,
 *  - product tables reference core tables by foreign key and never alter them.
 * A project lives under a tenant (workspace) and keys are unique per tenant.
 */
import { sql } from "drizzle-orm"
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core"
import { coreTenants } from "../core.js"

export const hubProjects = pgTable(
  "hub_projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => coreTenants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    key: text("key").notNull(),
    template: text("template").notNull(),
    goal: text("goal"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("hub_projects_tenant_id_idx").on(t.tenantId),
    uniqueIndex("hub_projects_tenant_key_key").on(t.tenantId, t.key),
    check("hub_projects_template_check", sql`${t.template} in ('kanban', 'scrum')`),
  ],
)
