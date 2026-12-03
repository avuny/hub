// New Hub test for the copied filter helpers (owner review on #33: books has no tests).
import { describe, expect, it } from "vitest"

import {
  cleanFilterValues,
  countActiveFilters,
  getActiveFilters,
  isFilterValueEmpty,
  removeFilterValue,
} from "./data-table-filter-utils"
import type { FilterField } from "./data-table-types"

describe("isFilterValueEmpty", () => {
  it("treats missing, blank and empty collections as empty", () => {
    expect(isFilterValueEmpty(undefined)).toBe(true)
    expect(isFilterValueEmpty("")).toBe(true)
    expect(isFilterValueEmpty("   ")).toBe(true)
    expect(isFilterValueEmpty([])).toBe(true)
    expect(isFilterValueEmpty({ min: undefined, max: undefined })).toBe(true)
    expect(isFilterValueEmpty({ from: "", to: "" })).toBe(true)
  })

  it("treats real values as non-empty", () => {
    expect(isFilterValueEmpty("x")).toBe(false)
    expect(isFilterValueEmpty(["a"])).toBe(false)
    expect(isFilterValueEmpty({ min: "1" })).toBe(false)
    expect(isFilterValueEmpty({ to: "2026-01-01" })).toBe(false)
  })
})

describe("cleanFilterValues and countActiveFilters", () => {
  it("strips empty entries and counts what remains", () => {
    const values = { status: [], q: "  ", page: "2", range: { min: "1" } }
    expect(cleanFilterValues(values)).toEqual({ page: "2", range: { min: "1" } })
    expect(countActiveFilters(values)).toBe(2)
    expect(countActiveFilters({})).toBe(0)
  })
})

describe("removeFilterValue", () => {
  it("removes one key without mutating the input", () => {
    const values = { a: "1", b: "2" }
    expect(removeFilterValue(values, "a")).toEqual({ b: "2" })
    expect(values).toEqual({ a: "1", b: "2" })
  })
})

describe("getActiveFilters", () => {
  const fields: FilterField[] = [
    { id: "q", label: "Search", type: "text" },
    { id: "status", label: "Status", type: "select", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
    { id: "tags", label: "Tags", type: "multiselect", options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] },
    { id: "qty", label: "Quantity", type: "number-range", minLabel: "Min", maxLabel: "Max" },
    { id: "when", label: "When", type: "date-range", fromLabel: "From", toLabel: "To" },
  ]

  it("skips empty values and builds display chips per field type", () => {
    const chips = getActiveFilters(fields, {
      q: "bolt",
      status: "open",
      tags: ["a", "b"],
      qty: { min: "2" },
      when: { from: "2026-01-01", to: "2026-01-31" },
      unknown: "ignored",
    })
    expect(chips).toEqual([
      { id: "q", label: "Search", valueLabel: "bolt" },
      { id: "status", label: "Status", valueLabel: "Open" },
      { id: "tags", label: "Tags", valueLabel: "A, B" },
      { id: "qty", label: "Quantity", valueLabel: "≥ 2" },
      { id: "when", label: "When", valueLabel: "2026-01-01 – 2026-01-31" },
    ])
  })

  it("falls back to the raw value for unknown options and keeps range ends", () => {
    expect(getActiveFilters(fields, { status: "archived" })[0]?.valueLabel).toBe("archived")
    expect(getActiveFilters(fields, { qty: { max: "9" } })[0]?.valueLabel).toBe("≤ 9")
  })
})
