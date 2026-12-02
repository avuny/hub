import { deriveSidebar, productRegistry } from "@avuny/hub-contracts"
import { Outlet } from "@tanstack/react-router"
import { Sidebar } from "../shell"
import { t } from "../i18n/i18n"

/**
 * Hub's wiring of the shell: product registry in, generic shell out. Everything product-specific
 * lives in this folder (src/hub). The shell folder never imports from here.
 * P1 replaces the stubbed `can` with the user's real permission snapshot and adds sign-in.
 */
export function HubApp() {
  const groups = deriveSidebar(productRegistry, "en")
  return (
    <div>
      <header>{t("en", "appName")}</header>
      <Sidebar groups={groups} can={() => true} hrefFor={(p) => `/${productRegistry.tenant.urlSegment}${p}`} />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
