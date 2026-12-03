// New Hub test for the adapted Sheet (owner review on #33: localized close label).
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { Sheet, SheetContent } from "./sheet"

afterEach(cleanup)

describe("SheetContent close label", () => {
  it("uses the injected Arabic label for the icon-only close control", () => {
    render(
      <Sheet open>
        <SheetContent closeLabel="إغلاق">body</SheetContent>
      </Sheet>
    )
    expect(screen.getByRole("button", { name: "إغلاق" })).toBeTruthy()
    expect(screen.queryByText("Close")).toBeNull()
  })

  it("renders no close control when showCloseButton is false", () => {
    render(
      <Sheet open>
        <SheetContent showCloseButton={false}>body</SheetContent>
      </Sheet>
    )
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("requires closeLabel at the type level while the button shows", () => {
    // @ts-expect-error closeLabel is required unless showCloseButton is false
    const el = <SheetContent>body</SheetContent>
    expect(el).toBeTruthy()
  })

  it("positions the close control with a logical end offset for RTL", () => {
    render(
      <Sheet open>
        <SheetContent closeLabel="إغلاق">body</SheetContent>
      </Sheet>
    )
    const cls = screen.getByRole("button", { name: "إغلاق" }).className
    expect(cls).toContain("end-3")
    expect(cls).not.toContain("right-3")
  })
})
