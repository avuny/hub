// New Hub test for the copied modal wrapper (owner review on #34: books has no tests).
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DialogContent, DialogFooter, Dialog } from "../../components/dialog"
import { Modal } from "./index"

afterEach(cleanup)

const trigger = <button type="button">Open dialog</button>

describe("Modal", () => {
  it("is controlled: renders children only while open", () => {
    const { rerender } = render(
      <Modal closeLabel="Close" open={false} onOpenChange={() => {}} trigger={trigger}>
        body text
      </Modal>
    )
    expect(screen.queryByText("body text")).toBeNull()

    rerender(
      <Modal closeLabel="Close" open={true} onOpenChange={() => {}} trigger={trigger}>
        body text
      </Modal>
    )
    expect(screen.getByText("body text")).toBeTruthy()
  })

  it("calls onOpenChange(true) when the trigger is activated", () => {
    const onOpenChange = vi.fn()
    render(
      <Modal closeLabel="Close" open={false} onOpenChange={onOpenChange} trigger={trigger}>
        body text
      </Modal>
    )
    fireEvent.click(screen.getByRole("button", { name: "Open dialog" }))
    // Base UI calls onOpenChange(open, eventDetails).
    expect(onOpenChange).toHaveBeenCalledOnce()
    expect(onOpenChange.mock.calls[0]?.[0]).toBe(true)
  })

  it("calls onOpenChange(false) when the close control is activated", () => {
    const onOpenChange = vi.fn()
    render(
      <Modal closeLabel="Close" open={true} onOpenChange={onOpenChange} trigger={trigger}>
        body text
      </Modal>
    )
    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    // Base UI calls onOpenChange(open, eventDetails).
    expect(onOpenChange).toHaveBeenCalledOnce()
    expect(onOpenChange.mock.calls[0]?.[0]).toBe(false)
  })
})

describe("localized close labels (review on #34)", () => {
  it("Modal icon-only close control uses the injected Arabic label", () => {
    render(
      <Modal open onOpenChange={() => {}} trigger={trigger} closeLabel="إغلاق">
        body
      </Modal>
    )
    expect(screen.getByRole("button", { name: "إغلاق" })).toBeTruthy()
    expect(screen.queryByText("Close")).toBeNull()
  })

  it("DialogFooter close button uses the injected Arabic label", () => {
    render(
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <DialogFooter showCloseButton closeLabel="إغلاق" />
        </DialogContent>
      </Dialog>
    )
    expect(screen.getByRole("button", { name: "إغلاق" })).toBeTruthy()
    expect(screen.queryByText("Close")).toBeNull()
  })

  it("both controls close the dialog and fail loudly without a label", () => {
    const onOpenChange = vi.fn()
    render(
      <Modal open onOpenChange={onOpenChange} trigger={trigger} closeLabel="إغلاق">
        body
      </Modal>
    )
    fireEvent.click(screen.getByRole("button", { name: "إغلاق" }))
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    // @ts-expect-error runtime guard backs up the type for untyped callers
    expect(() => render(<Dialog open><DialogContent /></Dialog>)).toThrow(/closeLabel/)
    spy.mockRestore()
  })
})

describe("closeLabel is required by type while the close button shows (review on #34)", () => {
  it("rejects a missing closeLabel at compile time", () => {
    // @ts-expect-error closeLabel is required unless showCloseButton is false
    const content = <DialogContent>x</DialogContent>
    // @ts-expect-error footer close button needs a label
    const footer = <DialogFooter showCloseButton />
    expect([content, footer]).toHaveLength(2)
  })
})
