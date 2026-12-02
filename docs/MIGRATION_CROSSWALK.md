# Documentation Migration Crosswalk

This bundle is a proposed replacement for the previous `docs/` tree.

| Previous source | New canonical home |
|---|---|
| `docs/README.md` | `docs/README.md` |
| `docs/spec/HUB-SPEC.md` goal/non-goals | `00-product/PRODUCT_BRIEF.md`, `SCOPE.md` |
| `docs/spec/HUB-SPEC.md` functional behaviour | `00-product/PRODUCT_REQUIREMENTS.md` |
| `HUB-SPEC.md` domain/data model | `01-architecture/DOMAIN_MODEL.md`, `DATA_AND_MIGRATIONS.md` |
| `HUB-SPEC.md` auth/RBAC/security | `01-architecture/SECURITY_AND_AUTHORIZATION.md` |
| `HUB-SPEC.md` API/MCP | `01-architecture/API_AND_INTEGRATIONS.md` |
| `HUB-SPEC.md` web | `01-architecture/WEB_PRODUCT_EXPERIENCE.md` |
| `DECISIONS-SINCE-V2.0.md` | `05-decisions/DECISION_REGISTER.md`, `02-delivery/RISKS_AND_OPEN_DECISIONS.md` |
| `docs/decisions/README.md` + ADRs | Decision register; preserve full ADR history under Git or copy into new ADR archive |
| `docs/architecture/PORTS.md` | `01-architecture/PORTS_AND_ADAPTERS.md` |
| `docs/core/CORE-EXTRACTION-PLAN.md` | `01-architecture/CORE_EXTRACTION_STRATEGY.md` |
| `docs/TESTING.md` | `04-agents/TESTING_STRATEGY.md` |
| `docs/GIT.md` | `04-agents/START_HERE.md` and `EXECUTION_WORKFLOW.md`; root AGENTS retains Git rules |
| `docs/FRONTEND.md` | `01-architecture/WEB_PRODUCT_EXPERIENCE.md` |
| `docs/features/REGISTRY.md` | `03-modules/CATALOG.md` (sync status from GitHub/code) |
| `docs/FEATURE-TRACKING.md` | `04-agents/DOCUMENTATION_MAINTENANCE.md` |
| `docs/templates/*` | `06-templates/*` |
| `docs/modules/<name>/*` | `03-modules/<name>/README.md` + issue slice; keep progress evidence with implementation |
| `docs/proposals/` | Proposal folder/issues; only accepted decisions enter register |

## Repository integration required

Replacing `docs/` alone breaks references from the existing root `AGENTS.md` and `.agents/workflows/new-module.md`. This ZIP includes companion replacements at `repo-integration/AGENTS.md` and `repo-integration/.agents/workflows/new-module.md`. Review and apply in the same documentation migration PR. Keep other existing `.agents/rules/` and skills, but update links that still refer to old paths.

## What was not inferred

- Module status was not derived from the registry alone; verify implementation status in code and live issues.
- Runtime, DB driver, production email provider, workspace chat-group quota and OAuth registration remain open.
- P2+ issue IDs are not invented.
