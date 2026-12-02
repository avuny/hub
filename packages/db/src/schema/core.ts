/**
 * Core-shaped tables. Rules (core plan section 6, .agents/rules/05-core-boundary.md):
 *  - the table name starts with `core_`,
 *  - the tenant is called `tenant` here; the product calls it "workspace" in the UI and API,
 *  - product tables reference these by foreign key and never alter them.
 * Only core_tenants exists in the scaffold. P1a adds users, sessions, members, roles,
 * role assignments, tokens, invites and the activity log (see the P1a issue).
 */
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

export const coreTenants = pgTable("core_tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})
