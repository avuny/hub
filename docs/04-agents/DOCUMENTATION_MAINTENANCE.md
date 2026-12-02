# Documentation Maintenance Rules

## Change order

- Behaviour change: update product/module requirement and acceptance before or with code.
- Architecture change: update architecture reference and accepted ADR/owner decision.
- New feature: add/update module brief, slice, test plan and registry row.
- Progress: update issue, module status and catalog/registry in same PR.

## Synchronize these artifacts

| Change | Required updates |
|---|---|
| New module | Catalog, brief, slice/issue, registry, permissions/events/locales, tests |
| Permission/action/event | Registry, en/ar, events lock, security spec, tests |
| DB schema | Module spec, data model if cross-cutting, migration, integration tests |
| Port/adapter | Ports reference, contract tests, ADR 0007 if decision changes |
| Scope/phase change | Product scope/requirements, roadmap/dependencies, decision register and affected issues |
| Architecture decision | ADR context/options/decision/consequences and impacted references |
| Completion | Progress, catalog/status, evidence, linked PR |

## Rules

Each fact has one canonical home; other docs link to it. Decisions are proposed/accepted/superseded/rejected. Open questions state owner, recommended default, impact and blocking status. No empty headings/placeholder acceptance in ready modules. A module is not done because a folder/PR exists. Prefer links over copied specs. Agents must be able to resume without chat history.
