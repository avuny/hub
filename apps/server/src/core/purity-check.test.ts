import { execFileSync } from "node:child_process"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

const repoRoot = join(__dirname, "..", "..", "..", "..")
const run = (root: string) =>
  execFileSync("node", ["scripts/check-core-purity.mjs", root], { cwd: repoRoot, encoding: "utf8", stdio: "pipe" })

describe("core purity and host boundary check", () => {
  it("passes on clean business code", () => {
    expect(run("scripts/fixtures/pure")).toContain("passed")
  })

  it("fails when business code imports node:*, ws or reads process.env", () => {
    let stderr = ""
    try {
      run("scripts/fixtures/impure")
      expect.unreachable("the check must fail on the impure fixture")
    } catch (error) {
      stderr = String((error as { stderr?: string }).stderr)
    }
    expect(stderr).toContain("host boundary")
    expect(stderr).toContain("node:")
    expect(stderr).toContain(String.raw`process\.env`)
  })
})
