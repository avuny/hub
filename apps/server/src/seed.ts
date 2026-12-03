/**
 * Seed the system roles from the contracts registry (issue #6, hub spec 4.1).
 *
 *   pnpm --filter @avuny/hub-server seed            # dry-run: prints the plan, writes nothing
 *   pnpm --filter @avuny/hub-server seed -- --apply # apply: insert missing roles/grants, remove stale grants
 *
 * Idempotent: running it twice in a row is a no-op. A dry-run always lists the grants
 * that --apply would remove, so a registry change that drops a permission is reviewed
 * before any row is deleted.
 */
import { productRegistry } from "@avuny/hub-contracts"
import { createDb } from "@avuny/hub-db"
import { loadEnv } from "./env.js"
import { applySeedPlan, loadSystemRoleState } from "./seed/apply.js"
import { planSystemRoleSeed } from "./seed/plan.js"

const apply = process.argv.includes("--apply")
const env = loadEnv()
const { db, close } = createDb(env.DATABASE_URL)

async function main() {
  const { roles, permissions } = await loadSystemRoleState(db)
  const plan = planSystemRoleSeed(productRegistry, roles, permissions)

  console.log(`seed ${apply ? "--apply" : "(dry-run)"}`)
  console.log(`roles to insert: ${plan.rolesToInsert.map((r) => r.key).join(", ") || "none"}`)
  console.log(`grants to insert: ${plan.grantsToInsert.length}`)
  for (const g of plan.grantsToRemove)
    console.log(`remove grant: ${g.roleKey} ${g.action}:${g.resource} ${g.resourceId}`)
  console.log(`grants to remove: ${plan.grantsToRemove.length}${apply ? "" : " (dry-run only; pass --apply to remove)"}`)

  if (!apply) return
  await applySeedPlan(db, roles, plan)
  console.log("seed applied")
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => close())
