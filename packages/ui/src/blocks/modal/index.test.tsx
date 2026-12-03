// New Hub test for the copied modal wrapper (owner review on #34: books has no tests).
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Modal } from "./index"

afterEach(cleanup)

const trigger = <button type="button">Open dialog</button>

describe("Modal", () => {
  it("is controlled: renders children only while open", () => {
    const { rerender } = render(
      <Modal open={false} onOpenChange={() => {}} trigger={trigger}>
        body text
      </Modal>
    )
    expect(screen.queryByText("body text")).toBeNull()

    rerender(
      <Modal open={true} onOpenChange={() => {}} trigger={trigger}>
        body text
      </Modal>
    )
    expect(screen.getByText("body text")).toBeTruthy()
  })

  it("calls onOpenChange(true) when the trigger is activated", () => {
    const onOpenChange = vi.fn()
    render(
      <Modal open={false} onOpenChange={onOpenChange} trigger={trigger}>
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
      <Modal open={true} onOpenChange={onOpenChange} trigger={trigger}>
        body text
      </Modal>
    )
    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    // Base UI calls onOpenChange(open, eventDetails).
    expect(onOpenChange).toHaveBeenCalledOnce()
    expect(onOpenChange.mock.calls[0]?.[0]).toBe(false)
  })
})
