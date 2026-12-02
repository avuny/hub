// Fails when core-shaped code imports hub code. Core folders must stay extractable (core plan v1.1, section 12.6).
// Core folders: any directory named `core` under packages/*/src and apps/*/src, and apps/web/src/shell.
// Forbidden in them: imports of a `hub` folder, product.registry, or @avuny/hub-db / hub-server paths.
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, sep } from "node:path"

const roots = ["packages", "apps"]
const bad = []
const isCore = (p) => p.split(sep).includes("core") || p.includes(`web${sep}src${sep}shell`)
const forbidden = [/from\s+["'][^"']*\/hub\//, /from\s+["'][^"']*product\.registry/, /from\s+["']@avuny\/hub-db/, /from\s+["'][^"']*\/modules\/(?!core)/]

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name.startsWith(".")) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) && isCore(p)) {
      const text = readFileSync(p, "utf8")
      for (const re of forbidden) if (re.test(text)) bad.push(`${p}: matches ${re}`)
    }
  }
}
import { existsSync } from "node:fs"
for (const r of roots) if (existsSync(r)) walk(r)
if (bad.length) {
  console.error("Core purity check failed:\n" + bad.join("\n"))
  process.exit(1)
}
console.log("Core purity check passed")
