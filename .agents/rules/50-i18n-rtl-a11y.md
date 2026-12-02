# Rule: i18n, RTL, accessibility

- Locales: `en` and `ar`, both required. A missing Arabic string fails the registry validation or the locale parity test.
- Permission labels and role names exist in both locales (they come from the registry).
- `applyLocale` sets `lang` and `dir` on `<html>`. Use logical CSS properties. Flip directional icons in RTL.
- Dates, numbers and relative times go through `Intl` with the active locale.
- Interactive elements are reachable by keyboard, have visible focus and accessible names. Forms show field errors next to the field and announce them.
- Contrast and touch targets: follow WCAG AA basics; touch targets at least 40 px on mobile widths.
