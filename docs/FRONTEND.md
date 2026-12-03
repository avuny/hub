# Frontend

- Stack: React 19, Vite, TanStack Router and Query. Styling choice (Tailwind 4 and a shadcn-style `packages/ui`, as in avuny/books) is part of the P1 web issue; until then the scaffold has unstyled markup only.
- Folders: `src/shell/` core-shaped generic shell (no hub imports), `src/hub/` Hub wiring, `src/hub/features/<name>/` Hub screens (`src/hub/` is Hub wiring and screens), `src/i18n/` locales and `applyLocale`.
- Small, testable components with injected data and callbacks. Containers do data and navigation; views are pure.
- One theme file holds colors, radius and fonts (semantic tokens, light and dark). No hard-coded colors.
- English and Arabic from day one, RTL-safe (logical properties). No hard-coded user-facing strings.
- Screens are responsive. Check 360 px and 1280 px, English and Arabic, and attach screenshots to the PR.
- Markdown from cards and pages is sanitized on render (no raw HTML or script).
