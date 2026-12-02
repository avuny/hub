import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { HubApp } from "./hub/hub-app"
import { applyLocale } from "./i18n/i18n"

applyLocale("en")

const rootRoute = createRootRoute({ component: HubApp })
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: () => null })
const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]) })
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

const queryClient = new QueryClient()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
)
