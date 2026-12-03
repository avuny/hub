// New Hub test for the adapted app-sidebar block: every accessible string is injected (Arabic here), none is hard-coded English.
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { SidebarProvider, useSidebar } from "@avuny/hub-ui/components/sidebar"

import { AppSidebar } from "./app-sidebar"
import { SidebarSearchTrigger } from "./sidebar-search-trigger"
import { WorkspaceSwitcher } from "./workspace-switcher"

function stubMatchMedia(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

beforeAll(() => {
  stubMatchMedia(false)
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
  Element.prototype.scrollIntoView = () => {}
})
afterAll(() => vi.unstubAllGlobals())
afterEach(cleanup)

const ar = {
  navLabel: "التنقل الرئيسي",
  railLabel: "تبديل الشريط الجانبي",
  mobileTitle: "الشريط الجانبي",
}

describe("app-sidebar localization", () => {
  it("uses injected Arabic labels for the nav landmark and the rail", () => {
    render(
      <SidebarProvider>
        <AppSidebar
          dir="rtl"
          sections={[{ id: "s", items: [{ id: "home", label: "الرئيسية", href: "/" }] }]}
          {...ar}
        />
      </SidebarProvider>
    )
    expect(screen.getByRole("navigation", { name: ar.navLabel })).toBeTruthy()
    expect(screen.getByLabelText(ar.railLabel)).toBeTruthy()
    expect(screen.getByText("الرئيسية")).toBeTruthy()
    expect(screen.queryByText(/Toggle Sidebar|Main navigation/)).toBeNull()
  })

  it("search trigger shows the injected placeholder", () => {
    render(
      <SidebarProvider>
        <SidebarSearchTrigger onOpen={() => {}} placeholder="بحث…" />
      </SidebarProvider>
    )
    expect(screen.getByText("بحث…")).toBeTruthy()
    expect(screen.queryByText("Search…")).toBeNull()
  })

  it("workspace switcher uses the injected Arabic labels", () => {
    const labels = {
      switchWorkspace: "تبديل مساحة العمل",
      searchPlaceholder: "ابحث عن مساحة عمل…",
      empty: "لا توجد مساحة عمل.",
      create: "إنشاء مساحة عمل",
    }
    render(
      <SidebarProvider>
        <WorkspaceSwitcher
          workspaces={[{ id: "a", name: "أ" }, { id: "b", name: "ب" }]}
          activeId="a"
          onSelect={() => {}}
          onCreate={() => {}}
          labels={labels}
        />
      </SidebarProvider>
    )
    expect(screen.getByText(labels.switchWorkspace)).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /أ/ }))
    expect(screen.getByPlaceholderText(labels.searchPlaceholder)).toBeTruthy()
    expect(screen.getByText(labels.create)).toBeTruthy()
    expect(screen.queryByText("Create workspace")).toBeNull()
  })

  it("mobile drawer uses the injected title, no English, no close button", () => {
    stubMatchMedia(true)
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 })
    function Opener() {
      const { setOpenMobile } = useSidebar()
      return <button onClick={() => setOpenMobile(true)}>open</button>
    }
    render(
      <SidebarProvider>
        <Opener />
        <AppSidebar dir="rtl" sections={[]} {...ar} mobileDescription="قائمة التنقل" />
      </SidebarProvider>
    )
    fireEvent.click(screen.getByText("open"))
    expect(screen.getByText(ar.mobileTitle)).toBeTruthy()
    expect(screen.getByText("قائمة التنقل")).toBeTruthy()
    expect(screen.queryByText(/Sidebar|Close/)).toBeNull()
    expect(document.querySelector("[data-slot='sheet-close']")).toBeNull()
  })
})
