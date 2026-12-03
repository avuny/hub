import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { checkCore, stripComments } from "./check-core-purity.mjs"

const MANIFEST = { version: 1, entries: [{ path: "packages/contracts/src/core", package: "@avuny/core-rbac", issues: [8] }] }
const LEDGER = "| Hub path | Books path | Commit | Mechanical | Differences |\n|---|---|---|---|---|\n| `a.ts` | `packages/x/y.ts` | abc1234 | none | none |\n"
const FILE = "packages/contracts/src/core/a.ts"

function fixture(files, { manifest = MANIFEST, ledger = LEDGER } = {}) {
  const root = mkdtempSync(join(tmpdir(), "core-"))
  const all = { ...files }
  if (manifest) all["core.manifest.json"] = JSON.stringify(manifest)
  if (ledger !== null) all["docs/decisions/0005-books-copies.md"] = ledger
  for (const [p, c] of Object.entries(all)) {
    mkdirSync(dirname(join(root, p)), { recursive: true })
    writeFileSync(join(root, p), c)
  }
  return root
}
const run = (files, opts) => checkCore(fixture(files, opts))

test("clean core file passes", () => {
  assert.deepEqual(run({ [FILE]: "export const a = 1\n" }), [])
})

test("rule 1: file outside the manifest fails", () => {
  const bad = run({ "packages/contracts/src/core/other/b.ts": "export const b = 1\n", "apps/server/src/core/c.ts": "export const c = 1\n" })
  assert.equal(bad.filter((b) => b.includes("rule 1")).length, 1)
  assert.ok(bad[0].includes("apps/server/src/core/c.ts"))
})

test("rule 1: missing manifest fails", () => {
  assert.ok(run({ [FILE]: "export const a = 1\n" }, { manifest: null }).some((b) => b.includes("core.manifest.json")))
})

test("rule 2: Hub imports fail", () => {
  for (const imp of ['import { x } from "../hub/x"', 'import { r } from "../product.registry"', 'import { d } from "@avuny/hub-db"', 'import { m } from "../../modules/foo"']) {
    assert.ok(run({ [FILE]: imp + "\n" }).some((b) => b.includes("rule 2")), imp)
  }
})

test("rule 2: platform APIs fail", () => {
  for (const src of ["const a = process.env.X", 'import fs from "node:fs"', 'import { a } from "cloudflare:workers"', 'import { WebSocket } from "ws"', 'import pg from "pg"']) {
    assert.ok(run({ [FILE]: src + "\n" }).some((b) => b.includes("rule 2")), src)
  }
})

test("rule 2: platform APIs are fine in a comment and in a test file", () => {
  assert.deepEqual(run({ [FILE]: "// never process.env here\nexport const a = 1\n", "packages/contracts/src/core/a.test.ts": 'import fs from "node:fs"\n' }), [])
})

test("rule 3: header with a books path missing from the ledger fails", () => {
  const bad = run({ [FILE]: "// copied from avuny/books packages/x/missing.ts @ abc1234\nexport const a = 1\n" })
  assert.ok(bad.some((b) => b.includes("rule 3")))
})

test("rule 3: header with a ledgered books path passes, adapted from too", () => {
  assert.deepEqual(run({ [FILE]: "// copied from avuny/books packages/x/y.ts @ abc1234\nexport const a = 1\n" }), [])
  assert.deepEqual(run({ [FILE]: "// adapted from avuny/books packages/x/y.ts @ abc1234: plain strings\nexport const a = 1\n" }), [])
})

test("rule 4: Hub words in code fail, in comments they pass", () => {
  assert.ok(run({ [FILE]: 'export const label = "workspace"\n' }).some((b) => b.includes("rule 4")))
  assert.ok(run({ [FILE]: "export const chatId = 1\n" }).some((b) => b.includes("rule 4")))
  assert.deepEqual(run({ [FILE]: '/** the product calls it "workspace" */\n// chat group\nexport const a = 1\n' }), [])
})

test("rule 4: test files are exempt", () => {
  assert.deepEqual(run({ "packages/contracts/src/core/a.test.ts": 'export const w = "workspace"\n' }), [])
})

test("stripComments keeps line count", () => {
  assert.equal(stripComments("a\n/* x\ny */\nb // c\n").split("\n").length, 5)
})

test("rule 2 regression: forbidden API after a string containing // is still detected", () => {
  for (const src of [
    'const url = "https://example.test"; process.env.SECRET',
    'const u = "a//b"; process.env.SECRET',
    "const t = `a//b`; process.env.SECRET",
    "const u = 'a//b'; process.env.SECRET",
  ]) {
    assert.ok(run({ [FILE]: src + "\n" }).some((b) => b.includes("rule 2, platform API")), src)
  }
})

test("stripComments blanks real comments, keeps strings and templates, keeps line structure", () => {
  const a = stripComments('const u = "https://example.test" // real comment\n')
  assert.ok(a.startsWith('const u = "https://example.test"') && !a.includes("real comment"))
  const b = stripComments("const t = `a\n//b\nc`; const x = 1 // gone\n")
  assert.ok(b.includes("//b") && !b.includes("gone"))
  assert.equal(stripComments("a\n/* x\ny */\nb // c\n").split("\n").length, 5)
})

test("rule 2 regression: nested template literal with // inside an interpolation does not hide code (review on #30)", () => {
  for (const src of [
    'const t = `${true ? `a//b` : "x"}`; process.env.SECRET',
    'const t = `${`${"//"}`}`; process.env.SECRET',
    "const re = /a/; const u = 'a//b'; process.env.SECRET",
  ]) {
    assert.ok(run({ [FILE]: src + "\n" }).some((b) => b.includes("rule 2, platform API")), src)
  }
})

test("a forbidden API inside a real comment is still ignored", () => {
  assert.deepEqual(run({ [FILE]: "// process.env.X\n/* process.env.Y */\nexport const a = 1\n" }), [])
})
