// Two gates in one script:
// 1. Core purity: core-shaped code (any `core` folder under packages|apps, and apps/web/src/shell)
//    never imports hub code (`hub` folders, product.registry, @avuny/hub-db, modules).
// 2. Host boundary (ADR 0007, issue #17): apps/server code in core/ and modules/ never imports
//    adapters/ or platform APIs (cloudflare:*, ws, pg, @neondatabase/*, node:*) and never reads
//    process.env. Only src/adapters/** and the two entry.*.ts files may.
// Usage: node scripts/check-core-purity.mjs [roots...]   (default: packages apps)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, sep } from "node:path"

const roots = process.argv.slice(2)
if (roots.length === 0) roots.push("packages", "apps")

const bad = []
const isCore = (p) => p.split(sep).includes("core") || p.includes(`web${sep}src${sep}shell`)
const isServerBusinessCode = (p) =>
  p.includes(`apps${sep}server${sep}src${sep}`) &&
  (p.includes(`${sep}core${sep}`) || p.includes(`${sep}modules${sep}`))

const coreForbidden = [
  /from\s+["'][^"']*\/hub\//,
  /from\s+["'][^"']*product\.registry/,
  /from\s+["']@avuny\/hub-db/,
  /from\s+["'][^"']*\/modules\/(?!core)/,
]
const hostForbidden = [
  /from\s+["'][^"']*\/adapters\//,
  /from\s+["']cloudflare:/,
  /from\s+["']ws["']/,
  /from\s+["']pg["']/,
  /from\s+["']@neondatabase\//,
  /from\s+["']node:/,
  /process\.env/,
]

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name.startsWith(".")) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) {
      walk(p)
    } else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) {
      const text = readFileSync(p, "utf8")
      if (isCore(p)) for (const re of coreForbidden) if (re.test(text)) bad.push(`${p}: core matches ${re}`)
      if (isServerBusinessCode(p)) for (const re of hostForbidden) if (re.test(text)) bad.push(`${p}: host boundary matches ${re}`)
    }
  }
}

for (const r of roots) if (existsSync(r)) walk(r)
if (bad.length) {
  console.error("Core purity check failed:\n" + bad.join("\n"))
  process.exit(1)
}
console.log("Core purity check passed")
