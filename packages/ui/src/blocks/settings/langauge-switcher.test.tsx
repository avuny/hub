// New Hub test for the adapted language switcher (owner review on #36).
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import LanguageSwitcher from "./langauge-switcher"

afterEach(cleanup)

const props = {
  locale: "en" as const,
  locales: ["en", "ar"] as const,
  localeLabels: { en: "English", ar: "العربية" },
  label: "Language",
}

describe("LanguageSwitcher", () => {
  it("uses the label prop as the trigger's accessible name, without duplication", () => {
    render(<LanguageSwitcher {...props} updateLocale={() => {}} />)
    const trigger = screen.getByRole("button", { name: "Language" })
    expect(trigger).toHaveAccessibleName("Language")
    // The visible locale label is decorative and hidden from the name computation.
    expect(trigger.querySelector('[aria-hidden="true"]')?.textContent).toBe("English")
    expect(trigger.querySelector(".sr-only")).toBeNull()
  })

  it("offers single-selection (radio) locale items and reports the choice", () => {
    const updateLocale = vi.fn()
    render(<LanguageSwitcher {...props} updateLocale={updateLocale} />)
    fireEvent.click(screen.getByRole("button", { name: "Language" }))

    const items = screen.getAllByRole("menuitemradio")
    expect(items).toHaveLength(2)
    expect(screen.queryByRole("menuitemcheckbox")).toBeNull()

    fireEvent.click(screen.getByRole("menuitemradio", { name: "العربية" }))
    expect(updateLocale).toHaveBeenCalledWith("ar")
  })

  it("marks the active locale as checked", () => {
    render(<LanguageSwitcher {...props} updateLocale={() => {}} />)
    fireEvent.click(screen.getByRole("button", { name: "Language" }))
    expect(screen.getByRole("menuitemradio", { name: "English" })).toHaveAttribute("aria-checked", "true")
    expect(screen.getByRole("menuitemradio", { name: "العربية" })).toHaveAttribute("aria-checked", "false")
  })
})
