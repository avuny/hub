// New Hub test for the copied DataTableMobileCard (owner review on #33: keyboard activation and nested controls).
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DataTableMobileCard } from "./data-table-mobile-card"

afterEach(cleanup)

function setup() {
  const onClick = vi.fn()
  const onAction = vi.fn()
  const onLeading = vi.fn()
  const { container } = render(
    <DataTableMobileCard
      title="Ada"
      onClick={onClick}
      leading={
        <button type="button" onClick={onLeading}>
          Select Ada
        </button>
      }
      actions={
        <button type="button" onClick={onAction}>
          Edit Ada
        </button>
      }
    />
  )
  const card = container.firstElementChild as HTMLElement
  return { card, onClick, onAction, onLeading }
}

describe("DataTableMobileCard keyboard and nested controls", () => {
  it("is focusable and activates on Enter and Space", () => {
    const { card, onClick } = setup()
    expect(card.tabIndex).toBe(0)
    fireEvent.keyDown(card, { key: "Enter" })
    fireEvent.keyDown(card, { key: " " })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it("ignores other keys", () => {
    const { card, onClick } = setup()
    fireEvent.keyDown(card, { key: "a" })
    fireEvent.keyDown(card, { key: "Tab" })
    expect(onClick).not.toHaveBeenCalled()
  })

  it("activates on click of the card body", () => {
    const { card, onClick } = setup()
    fireEvent.click(card)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("does not trigger the card action from nested actions or leading control (click)", () => {
    const { onClick, onAction, onLeading } = setup()
    fireEvent.click(screen.getByText("Edit Ada"))
    fireEvent.click(screen.getByText("Select Ada"))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onLeading).toHaveBeenCalledTimes(1)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("does not trigger the card action from Enter/Space on nested controls", () => {
    const { onClick } = setup()
    for (const name of ["Edit Ada", "Select Ada"]) {
      fireEvent.keyDown(screen.getByText(name), { key: "Enter" })
      fireEvent.keyDown(screen.getByText(name), { key: " " })
    }
    expect(onClick).not.toHaveBeenCalled()
  })

  it("is not focusable and ignores keys without onClick", () => {
    const { container } = render(<DataTableMobileCard title="Grace" />)
    const card = container.firstElementChild as HTMLElement
    expect(card.hasAttribute("tabindex")).toBe(false)
    fireEvent.keyDown(card, { key: "Enter" })
  })
})
