// New Hub test for the copied DataTable (owner review on #33: keyboard access for onRowClick).
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DataTable } from "./data-table"

afterEach(cleanup)

type Row = { name: string }
const data: Row[] = [{ name: "Ada" }, { name: "Grace" }]

function TestTable({
  onRowClick,
  onAction = () => {},
}: {
  onRowClick?: (row: Row) => void
  onAction?: (name: string) => void
}) {
  const columns: ColumnDef<Row>[] = [
    { accessorKey: "name", header: "Name" },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <button type="button" onClick={() => onAction(row.original.name)}>
          Edit {row.original.name}
        </button>
      ),
    },
  ]
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() })
  return <DataTable table={table} emptyState="nothing here" onRowClick={onRowClick} />
}

const rowOf = (name: string) => {
  const row = screen.getByText(name).closest("tr")
  if (!row) throw new Error("row not found")
  return row
}

describe("DataTable onRowClick keyboard access", () => {
  it("makes rows focusable and activates on Enter and Space", () => {
    const onRowClick = vi.fn()
    render(<TestTable onRowClick={onRowClick} />)
    const row = rowOf("Ada")
    expect(row.tabIndex).toBe(0)

    fireEvent.keyDown(row, { key: "Enter" })
    expect(onRowClick).toHaveBeenCalledWith({ name: "Ada" })

    onRowClick.mockClear()
    fireEvent.keyDown(row, { key: " " })
    expect(onRowClick).toHaveBeenCalledWith({ name: "Ada" })
  })

  it("ignores other keys and still activates on click", () => {
    const onRowClick = vi.fn()
    render(<TestTable onRowClick={onRowClick} />)
    const row = rowOf("Grace")
    fireEvent.keyDown(row, { key: "a" })
    expect(onRowClick).not.toHaveBeenCalled()
    fireEvent.click(row)
    expect(onRowClick).toHaveBeenCalledWith({ name: "Grace" })
  })

  it("does not fire from nested controls, by click or keyboard", () => {
    const onRowClick = vi.fn()
    const onAction = vi.fn()
    render(<TestTable onRowClick={onRowClick} onAction={onAction} />)
    const button = screen.getByRole("button", { name: "Edit Ada" })

    fireEvent.click(button)
    expect(onAction).toHaveBeenCalledWith("Ada")
    expect(onRowClick).not.toHaveBeenCalled()

    fireEvent.keyDown(button, { key: "Enter" })
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it("keeps rows unfocusable without onRowClick", () => {
    render(<TestTable />)
    const row = rowOf("Ada")
    expect(row.tabIndex).toBe(-1)
    fireEvent.keyDown(row, { key: "Enter" })
    fireEvent.click(row)
    // no crash and nothing to assert against; the row carries no handler
    expect(row).toBeTruthy()
  })
})
