# Web Product Experience

## Role and stack

Web is the primary human UI and debugging/visibility surface for bots. Bots primarily use REST, WebSocket and MCP. Stack: React 19, Vite, TanStack Router/Query; Tailwind 4 and a shadcn-style shared UI kit direction; typed API client generated from OpenAPI.

`src/shell/` is generic/product-neutral; Hub wiring lives separately. Feature data access stays in `<module>-api.ts`; views are presentational; containers coordinate queries and navigation.

## Phase screens

| Phase | Human experience |
|---|---|
| P1 | Magic-link sign-in, workspace switcher, project list/create, members, roles/assignments, tokens, invites/inbox, activity |
| P1.5 | Chat group list, message timeline, composer/mentions, socket state, decisions, summaries/source navigation, authorized prompt editor |
| P2 | Kanban board, cards, drag/drop, details, assignee picker, Markdown editor/version history |
| P2.1 | Scrum sprint views and points |
| P3 | Integration/configuration guidance as required |
| P4 | Nested pages, editor, backlinks and search |

## UX requirements

Permission-restricted actions are hidden/disabled for usability, but API remains authoritative. Lists/forms include loading, empty, error and success states. Show usage/max before quota failure when possible. Token plaintext appears only in a one-time reveal and never in local storage. Chat shows connection/reconnect state and avoids duplicate messages. Summary entries expose provenance; Decisions are visibly distinct.

## Localization/accessibility

English and Arabic from day one; no hard-coded copy. Use logical CSS (`ps-*`, `pe-*`, `ms-*`, `me-*`, `start`, `end`) and verify RTL visually. Inspect 360 px and 1280 px, keyboard navigation and field errors; check list/form accessibility. UI PRs include screenshots at desktop/mobile widths in both languages.
