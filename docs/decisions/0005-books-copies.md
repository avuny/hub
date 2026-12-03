# 0005 What was copied from avuny/books

Origin: github.com/avuny/books, branch `dev`, commit `c402544` (2 Dec 2026). Record each copy here (path in hub, path in books, books commit, what changed) so later fixes can be ported.

| Hub path | Books path | Changes |
|---|---|---|
| `packages/contracts/src/core/rbac/rbac.ts` | `packages/contracts/src/role/rbac.ts` | plain string tokens instead of catalog types; organization became tenant; same allow/deny, wildcard, resourceId and `grantsAll` semantics |
| `packages/utils/src/result.ts` | `packages/utils/src/result.ts` | none |
| `packages/logger/src/index.ts` | `packages/logger/src/index.ts` | service name |
| `packages/typescript-config/*`, `packages/eslint-config/base.js` | same paths | scope renamed |
| `.agents/rules`, `AGENTS.md`, `docs/GIT.md`, `docs/TESTING.md` | same names | rewritten and pruned (no ERP rules) |
| `packages/ui/src/components/alert.tsx` | `packages/ui/src/components/alert.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/lib/utils.ts` | `packages/ui/src/lib/utils.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/lib/api-error.ts`, `packages/ui/src/lib/api-error.test.ts` | same paths | copied at books dev `686e379`; test import scope to `@avuny/hub-ui` |
| `packages/ui/src/lib/use-api-form.ts`, `packages/ui/src/lib/use-api-form.test.tsx` | same paths | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/types.ts` | `packages/ui/src/blocks/types.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/form/form-shell.tsx` | `packages/ui/src/blocks/form/form-shell.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/confirm-dialog.tsx` | `packages/ui/src/blocks/data-table/confirm-dialog.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-active-filters.tsx` | `packages/ui/src/blocks/data-table/data-table-active-filters.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-bulk-bar.tsx` | `packages/ui/src/blocks/data-table/data-table-bulk-bar.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-column-header.tsx` | `packages/ui/src/blocks/data-table/data-table-column-header.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-columns.tsx` | `packages/ui/src/blocks/data-table/data-table-columns.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-filter-utils.ts` | `packages/ui/src/blocks/data-table/data-table-filter-utils.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/data-table/data-table-filter.tsx` | `packages/ui/src/blocks/data-table/data-table-filter.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-menu-button.tsx` | `packages/ui/src/blocks/data-table/data-table-menu-button.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-mobile-card.tsx` | `packages/ui/src/blocks/data-table/data-table-mobile-card.tsx` | adapted at books dev `686e379`: cards with `onClick` are focusable and activate on Enter/Space (owner review on #33, no class fit - port back to books); import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-pagination.tsx` | `packages/ui/src/blocks/data-table/data-table-pagination.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-row-actions.tsx` | `packages/ui/src/blocks/data-table/data-table-row-actions.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-search.tsx` | `packages/ui/src/blocks/data-table/data-table-search.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-toolbar.tsx` | `packages/ui/src/blocks/data-table/data-table-toolbar.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table-types.ts` | `packages/ui/src/blocks/data-table/data-table-types.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/data-table/data-table-utils.ts` | `packages/ui/src/blocks/data-table/data-table-utils.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/data-table/data-table-view-tabs.tsx` | `packages/ui/src/blocks/data-table/data-table-view-tabs.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/data-table.tsx` | `packages/ui/src/blocks/data-table/data-table.tsx` | adapted at books dev `686e379`: rows with `onRowClick` are focusable and activate on Enter/Space (owner review on #33, no class fit - port back to books); import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/data-table/index.ts` | `packages/ui/src/blocks/data-table/index.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/data-table/use-data-table.ts` | `packages/ui/src/blocks/data-table/use-data-table.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/components/alert-dialog.tsx` | `packages/ui/src/components/alert-dialog.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/components/badge.tsx` | `packages/ui/src/components/badge.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/button.tsx` | `packages/ui/src/components/button.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/checkbox.tsx` | `packages/ui/src/components/checkbox.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/dropdown-menu.tsx` | `packages/ui/src/components/dropdown-menu.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/input.tsx` | `packages/ui/src/components/input.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/label.tsx` | `packages/ui/src/components/label.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/popover.tsx` | `packages/ui/src/components/popover.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/sheet.tsx` | `packages/ui/src/components/sheet.tsx` | adapted at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui`; `closeLabel` prop injected (type-required while the close button shows), no hard-coded English "Close"; close button uses logical `end-3` for RTL |
| `packages/ui/src/components/skeleton.tsx` | `packages/ui/src/components/skeleton.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/table.tsx` | `packages/ui/src/components/table.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/components/dialog.tsx` | `packages/ui/src/components/dialog.tsx` | adapted at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui`; `closeLabel` prop injected for DialogContent and DialogFooter (type-required while the close button shows), no hard-coded English "Close" |
| `packages/ui/src/blocks/modal/index.tsx` | `packages/ui/src/blocks/modal/index.tsx` | adapted at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui`; required `closeLabel` prop passed to DialogContent |
| `packages/ui/src/blocks/multi-step/lib/steps.ts` | `packages/ui/src/blocks/multi-step/lib/steps.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/lib/steps.test.ts` | `packages/ui/src/blocks/multi-step/lib/steps.test.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/hooks/use-multi-step.ts` | `packages/ui/src/blocks/multi-step/hooks/use-multi-step.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/hooks/use-multi-step.test.ts` | `packages/ui/src/blocks/multi-step/hooks/use-multi-step.test.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/ui/step-progress.tsx` | `packages/ui/src/blocks/multi-step/ui/step-progress.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/multi-step/ui/step-progress.test.tsx` | `packages/ui/src/blocks/multi-step/ui/step-progress.test.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/ui/step-switch.tsx` | `packages/ui/src/blocks/multi-step/ui/step-switch.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/ui/step-switch.test.tsx` | `packages/ui/src/blocks/multi-step/ui/step-switch.test.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/ui/step-alert.tsx` | `packages/ui/src/blocks/multi-step/ui/step-alert.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/multi-step/ui/step-alert.test.tsx` | `packages/ui/src/blocks/multi-step/ui/step-alert.test.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/ui/multi-step-flow.tsx` | `packages/ui/src/blocks/multi-step/ui/multi-step-flow.tsx` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/multi-step/ui/multi-step-flow.test.tsx` | `packages/ui/src/blocks/multi-step/ui/multi-step-flow.test.tsx` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/index.ts` | `packages/ui/src/blocks/multi-step/index.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/test-setup.ts` | `packages/ui/src/test-setup.ts` | copied at books dev `686e379`; none |
| `packages/ui/src/blocks/multi-step/AGENTS.md` | `packages/ui/src/blocks/multi-step/AGENTS.md` | copied at books dev `686e379`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/settings/langauge-switcher.tsx` | `packages/ui/src/blocks/settings/langauge-switcher.tsx` | adapted at books dev `686e379`: locale list and labels are props (registry data, class: registry field) instead of books' `@avuny/i18n` import; `label` is the trigger's accessible name and the menu uses radio items (owner review on #36); import scope to `@avuny/hub-ui`; file name typo (`langauge`) kept to match books |
| `packages/ui/src/components/sidebar.tsx` | `packages/ui/src/components/sidebar.tsx` | adapted at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui`; drawer title/description and trigger/rail labels injected, mobile close button hidden, physical right-*/text-left changed to logical end-*/text-start |
| `packages/ui/src/components/avatar.tsx` | `packages/ui/src/components/avatar.tsx` | copied at books dev `f33158b8`; none |
| `packages/ui/src/components/kbd.tsx` | `packages/ui/src/components/kbd.tsx` | copied at books dev `f33158b8`; none |
| `packages/ui/src/components/command.tsx` | `packages/ui/src/components/command.tsx` | adapted at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui`; title/description required (no English defaults), close button always off |
| `packages/ui/src/components/collapsible.tsx` | `packages/ui/src/components/collapsible.tsx` | copied at books dev `f33158b8`; none |
| `packages/ui/src/components/tooltip.tsx` | `packages/ui/src/components/tooltip.tsx` | copied at books dev `f33158b8`; none |
| `packages/ui/src/components/separator.tsx` | `packages/ui/src/components/separator.tsx` | copied at books dev `f33158b8`; none |
| `packages/ui/src/components/input-group.tsx` | `packages/ui/src/components/input-group.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/components/textarea.tsx` | `packages/ui/src/components/textarea.tsx` | copied at books dev `f33158b8`; none |
| `packages/ui/src/hooks/use-mobile.ts` | `packages/ui/src/hooks/use-mobile.ts` | copied at books dev `f33158b8`; none |
| `packages/ui/src/blocks/app-sidebar/app-sidebar.tsx` | `packages/ui/src/blocks/app-sidebar/app-sidebar.tsx` | adapted at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui`; navLabel required, railLabel added |
| `packages/ui/src/blocks/app-sidebar/icons.tsx` | `packages/ui/src/blocks/app-sidebar/icons.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/index.ts` | `packages/ui/src/blocks/app-sidebar/index.ts` | copied at books dev `f33158b8`; none |
| `packages/ui/src/blocks/app-sidebar/nav-badge.tsx` | `packages/ui/src/blocks/app-sidebar/nav-badge.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/nav-group.test.tsx` | `packages/ui/src/blocks/app-sidebar/nav-group.test.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/nav-group.tsx` | `packages/ui/src/blocks/app-sidebar/nav-group.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/nav-leaf-item.tsx` | `packages/ui/src/blocks/app-sidebar/nav-leaf-item.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/nav-link.tsx` | `packages/ui/src/blocks/app-sidebar/nav-link.tsx` | copied at books dev `f33158b8`; none |
| `packages/ui/src/blocks/app-sidebar/nav-parent-item.tsx` | `packages/ui/src/blocks/app-sidebar/nav-parent-item.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/nav-sub-item.tsx` | `packages/ui/src/blocks/app-sidebar/nav-sub-item.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/nav-utils.test.ts` | `packages/ui/src/blocks/app-sidebar/nav-utils.test.ts` | copied at books dev `f33158b8`; none |
| `packages/ui/src/blocks/app-sidebar/nav-utils.ts` | `packages/ui/src/blocks/app-sidebar/nav-utils.ts` | copied at books dev `f33158b8`; none |
| `packages/ui/src/blocks/app-sidebar/sidebar-search-trigger.tsx` | `packages/ui/src/blocks/app-sidebar/sidebar-search-trigger.tsx` | adapted at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui`; placeholder required (no English default) |
| `packages/ui/src/blocks/app-sidebar/sidebar-user-menu.test.tsx` | `packages/ui/src/blocks/app-sidebar/sidebar-user-menu.test.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/sidebar-user-menu.tsx` | `packages/ui/src/blocks/app-sidebar/sidebar-user-menu.tsx` | copied at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui` |
| `packages/ui/src/blocks/app-sidebar/types.ts` | `packages/ui/src/blocks/app-sidebar/types.ts` | copied at books dev `f33158b8`; none |
| `packages/ui/src/blocks/app-sidebar/workspace-switcher.tsx` | `packages/ui/src/blocks/app-sidebar/workspace-switcher.tsx` | adapted at books dev `f33158b8`; import scope `@workspace/ui` to `@avuny/hub-ui`; labels required in full (no English defaults) |

Not copied yet (P1 copies them, one module per PR, and adds rows here): auth (sessions, JWT, refresh), invitations, activity log, role module and permission checker, i18n helpers and shell components.
