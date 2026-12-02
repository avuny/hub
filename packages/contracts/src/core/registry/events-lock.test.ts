import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import registry from "../../product.registry.js"
import { deriveEvents, type ProductConfig } from "../index.js"

// Shipped event names are never renamed or removed (core plan section 5, rule 5).
// Adding events: run `UPDATE_EVENTS_LOCK=1 pnpm --filter @avuny/hub-contracts test` and commit the file.
const lockPath = fileURLToPath(new URL("../../../events.lock.json", import.meta.url))
const current = deriveEvents(registry as ProductConfig)

describe("events.lock.json", () => {
  if (process.env.UPDATE_EVENTS_LOCK === "1" || !existsSync(lockPath))
    writeFileSync(lockPath, JSON.stringify([...new Set([...(existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, "utf8")) : []), ...current])].sort(), null, 2) + "\n")
  const locked: string[] = JSON.parse(readFileSync(lockPath, "utf8"))
  it("keeps every shipped event", () => expect(locked.filter((e) => !current.includes(e))).toEqual([]))
  it("has every current event locked (run the update command and commit)", () => expect(current.filter((e) => !locked.includes(e))).toEqual([]))
})
