# Rule: web features

- Pure views get already-translated `copy`; only containers call i18n, API hooks or navigation.
- Only `<name>-api.ts` knows the generated client.
- Route files are thin: read params, render one feature component.
- Shell pieces live in `src/shell/` and are core-shaped (`05-core-boundary.md`). Hub screens live in `src/hub/features/<name>/` (see `docs/templates/MODULE-LAYOUT.md`).
- Semantic theme tokens only (no hard-coded colors). One theme file is the only place for colors, radius and fonts.
- Responsive from the start. Test the main screen at 360 px and 1280 px wide before asking for review, in English and Arabic.
