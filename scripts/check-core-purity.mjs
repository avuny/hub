// Core purity check (issue #29, core plan v1.1 section 12.6). Keeps core-shaped code extractable.
// Core-shaped locations: any directory named `core` under packages/*/src and apps/*/src,
// apps/web/src/shell, and packages/db/src/schema/core.ts.
// Rules, per file in those locations (test files are exempt from rules 2 and 4):
//   1. Covered by core.manifest.json (longest matching path wins).
//   2. No Hub imports (hub folder, product.registry, modules/*, @avuny/hub-db) and no platform APIs
//      (process.env, node:*, cloudflare:*, ws, pg).
//   3. A `copied from avuny/books <path> @ <commit>` or `adapted from ...` header needs the books path in the ledger.
//   4. No Hub words ("workspace", "chat") in code. Comments and strings in comments are ignored.
// Allow list: none by default. A line containing `core-purity-allow` is skipped (use sparingly, say why on the line).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"

const LEDGER = "docs/decisions/0005-books-copies.md"
const MANIFEST = "core.manifest.json"
const HUB_IMPORTS = [
  /from\s+["'][^"']*\/hub\//,
  /from\s+["'][^"']*product\.registry/,
  /from\s+["']@avuny\/hub-db/,
  /from\s+["'][^"']*\/modules\//,
]
const PLATFORM = [
  /\bprocess\.env\b/,
  /from\s+["']node:/,
  /\brequire\(\s*["']node:/,
  /from\s+["']cloudflare:/,
  /from\s+["']ws["']/,
  /from\s+["']pg["']/,
]
const HUB_WORDS = /\b(workspace|chat)/i
const HEADER = /(?:copied|adapted) from avuny\/books\s+`?(\S+?)`?\s+@\s+([0-9a-f]{7,40})/

const toPosix = (p) => p.split(sep).join("/")
const isTest = (p) => /\.(test|spec)\.(ts|tsx|mjs)$/.test(p)

export function isCoreFile(rel) {
  const parts = rel.split("/")
  if (!/\.(ts|tsx)$/.test(rel)) return false
  if (rel === "packages/db/src/schema/core.ts") return true
  if (rel.startsWith("apps/web/src/shell/")) return true
  const i = parts.indexOf("src")
  return (parts[0] === "packages" || parts[0] === "apps") && i > 0 && parts[i + 1] === "core"
}

function walk(root, dir, out) {
  for (const name of readdirSync(join(root, dir))) {
    if (name === "node_modules" || name === "dist" || name.startsWith(".")) continue
    const rel = dir ? `${dir}/${name}` : name
    if (statSync(join(root, rel)).isDirectory()) walk(root, rel, out)
    else if (isCoreFile(rel)) out.push(rel)
  }
}

// Remove comments, keeping line structure. A small state machine, not a regex: a
// regex cannot tell a real comment from "//" inside a string or template literal,
// which let forbidden code after such a string evade the checks (review on #30).
// Strings and templates are kept verbatim; line comments drop to the newline;
// block comments keep newlines. Unterminated strings/templates keep the rest as
// code, which can over-report but never hides code from the checks.
export function stripComments(src) {
  let out = ""
  let state = "code" // code | line | block | single | double | template
  let i = 0
  while (i < src.length) {
    const c = src[i]
    const next = src[i + 1]
    if (state === "code") {
      if (c === "/" && next === "/") { state = "line"; i += 2; continue }
      if (c === "/" && next === "*") { state = "block"; i += 2; continue }
      if (c === "'") { state = "single" }
      else if (c === '"') { state = "double" }
      else if (c === "`") { state = "template" }
      out += c; i += 1; continue
    }
    if (state === "line") {
      if (c === "\n") { state = "code"; out += c }
      i += 1; continue
    }
    if (state === "block") {
      if (c === "*" && next === "/") { state = "code"; i += 2; continue }
      if (c === "\n") out += c
      i += 1; continue
    }
    // Inside a string or template literal: escapes keep both characters.
    if (c === "\\") { out += c + (next ?? ""); i += 2; continue }
    if ((state === "single" && c === "'") || (state === "double" && c === '"') || (state === "template" && c === "`")) {
      state = "code"; out += c; i += 1; continue
    }
    if (c === "\n" && state !== "template") { state = "code"; out += c; i += 1; continue }
    out += c; i += 1
  }
  return out
}

function ledgerPaths(root) {
  const f = join(root, LEDGER)
  if (!existsSync(f)) return null
  const paths = new Set()
  for (const line of readFileSync(f, "utf8").split("\n")) {
    if (!line.startsWith("|")) continue
    const cells = line.split("|").slice(1, -1).map((c) => c.trim())
    if (cells.length < 3) continue
    for (const m of cells[1].matchAll(/`([^`]+)`/g)) paths.add(m[1])
  }
  return paths
}

export function checkCore(root = ".") {
  const bad = []
  const files = []
  for (const r of ["packages", "apps"]) if (existsSync(join(root, r))) walk(root, r, files)

  let manifest = null
  try {
    manifest = JSON.parse(readFileSync(join(root, MANIFEST), "utf8"))
  } catch {
    bad.push(`${MANIFEST}: missing or not valid JSON`)
  }
  const entries = manifest?.entries ?? []
  const ledger = ledgerPaths(root)

  for (const rel of files) {
    const text = readFileSync(join(root, rel), "utf8")
    const test = isTest(rel)

    if (manifest && !entries.some((e) => rel === e.path || rel.startsWith(e.path.replace(/\/$/, "") + "/"))) {
      bad.push(`${rel}: rule 1, not covered by ${MANIFEST}`)
    }

    const header = text.match(HEADER)
    if (header && !(ledger && ledger.has(header[1]))) {
      bad.push(`${rel}: rule 3, books path ${header[1]} is not in ${LEDGER}`)
    }

    if (test) continue
    const code = stripComments(text).split("\n")
    code.forEach((line, i) => {
      if (line.includes("core-purity-allow")) return
      for (const re of HUB_IMPORTS) if (re.test(line)) bad.push(`${rel}:${i + 1}: rule 2, Hub import (${re})`)
      for (const re of PLATFORM) if (re.test(line)) bad.push(`${rel}:${i + 1}: rule 2, platform API (${re})`)
      if (HUB_WORDS.test(line)) bad.push(`${rel}:${i + 1}: rule 4, Hub word in code`)
    })
  }
  return bad
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const bad = checkCore(process.cwd())
  if (bad.length) {
    console.error("Core purity check failed:\n" + bad.join("\n"))
    process.exit(1)
  }
  console.log("Core purity check passed")
}
