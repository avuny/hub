import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { sql } from "drizzle-orm"
import { coreTenants, createDb, runMigrations } from "@avuny/hub-db"
import { createStaticConfig, parseEnv } from "./ports/config.port.js"
import { createApp } from "../app.js"

// Needs the test database: pnpm test:db:up (see docs/TESTING.md).
const url = process.env.TEST_DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/avuny_hub_test"
const { db, close } = createDb(url, { max: 2 })

describe("database and migrations", () => {
  beforeAll(async () => {
    await runMigrations(url)
  })
  afterAll(async () => {
    await close()
  })

  it("applies migrations and writes a tenant row", async () => {
    const [row] = await db.insert(coreTenants).values({ name: "int-test" }).returning()
    expect(row?.name).toBe("int-test")
    await db.delete(coreTenants)
  })

  it("rolls a transaction back (real transactions)", async () => {
    await expect(
      db.transaction(async (tx) => {
        await tx.insert(coreTenants).values({ name: "will-roll-back" })
        throw new Error("boom")
      })
    ).rejects.toThrow("boom")
    const rows = await db.select().from(coreTenants)
    expect(rows).toHaveLength(0)
  })

  it("GET /health reports the database as up", async () => {
    const app = createApp({
      config: createStaticConfig(parseEnv({ DATABASE_URL: url })),
      checkDb: async () => {
        await db.execute(sql`select 1`)
        return true
      },
    })
    expect(await (await app.request("/api/v1/health")).json()).toEqual({ status: "ok", db: "up" })
  })
})
