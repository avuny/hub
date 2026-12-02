import { describe, expect, it } from "vitest"
import { deriveSidebar } from "@avuny/hub-contracts"
import registry from "@avuny/hub-contracts/registry"
import { visibleGroups } from "./sidebar"

describe("visibleGroups", () => {
  const groups = deriveSidebar(registry, "en")
  it("hides items the user cannot read", () => {
    const v = visibleGroups(groups, (k) => k === "read:project")
    expect(v.flatMap((g) => g.items.map((i) => i.module))).toEqual(["project"])
  })
  it("shows everything for a user who can do everything", () => {
    expect(visibleGroups(groups, () => true)).toHaveLength(groups.length)
  })
  it("hides empty groups", () => expect(visibleGroups(groups, () => false)).toEqual([]))
})
