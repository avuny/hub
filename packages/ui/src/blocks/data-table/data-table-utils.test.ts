// New Hub test for the copied utils (owner review on #33: books has no tests).
import { describe, expect, it } from "vitest"

import { getPageItems, isInteractiveTarget } from "./data-table-utils"

describe("getPageItems", () => {
  it("returns every page when there are at most 7", () => {
    expect(getPageItems(1, 1)).toEqual([1])
    expect(getPageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it("window around a middle page with ellipses on both sides", () => {
    expect(getPageItems(6, 12)).toEqual([1, "ellipsis-start", 5, 6, 7, "ellipsis-end", 12])
  })

  it("no leading ellipsis near the start, no trailing one near the end", () => {
    expect(getPageItems(2, 12)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 12])
    expect(getPageItems(11, 12)).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12])
  })
})

describe("isInteractiveTarget", () => {
  const build = () => {
    const row = document.createElement("tr")
    const cell = document.createElement("td")
    const button = document.createElement("button")
    const span = document.createElement("span")
    button.appendChild(span)
    cell.appendChild(button)
    row.appendChild(cell)
    return { row, cell, button, span }
  }

  it("is false for the row and plain cell content", () => {
    const { row, cell } = build()
    expect(isInteractiveTarget(row)).toBe(false)
    expect(isInteractiveTarget(cell)).toBe(false)
    expect(isInteractiveTarget(null)).toBe(false)
  })

  it("is true for controls and their children", () => {
    const { button, span } = build()
    expect(isInteractiveTarget(button)).toBe(true)
    expect(isInteractiveTarget(span)).toBe(true)
  })

  it("is true for ARIA roles used by custom controls", () => {
    const { cell } = build()
    const box = document.createElement("div")
    box.setAttribute("role", "checkbox")
    const inner = document.createElement("span")
    box.appendChild(inner)
    cell.appendChild(box)
    expect(isInteractiveTarget(inner)).toBe(true)
  })
})
