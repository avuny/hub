import { migrate } from "drizzle-orm/postgres-js/migrator"
import { fileURLToPath } from "node:url"
import { createDb } from "./client.js"

export const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url))

/** Runs every pending migration in order. Core-shaped tables come first because their files are numbered first. */
export async function runMigrations(url: string) {
  const { db, close } = createDb(url, { max: 1 })
  try {
    await migrate(db, { migrationsFolder })
  } finally {
    await close()
  }
}
