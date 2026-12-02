# Hub docs index

Hub's documentation has two layers, merged in PR (docs: combine documentation bundle with repo docs):

1. **Product and delivery reference** (`00-product/` to `06-templates/`): the human-readable system — brief, requirements, architecture, roadmap, slices, module briefs, decision register, risks and open decisions. Written so a reader with no chat history can understand the product cold.
2. **Engineering working docs** (`spec/`, `decisions/`, `core/`, `architecture/`, `modules/`, `features/`, `templates/`, plus root `AGENTS.md` and `.agents/`): the agent-facing rules, the v2.0 spec text, ADRs, and the per-module SPEC / IMPLEMENTATION-PLAN / PROGRESS / TEST-PLAN files that bots fill in and resume from.

Root `AGENTS.md` and `.agents/` remain mandatory and unchanged. Nothing in this layer replaces them.

`repo-integration/` holds the bundle's *proposed* replacements for root `AGENTS.md` and `.agents/workflows/new-module.md`. They are kept for reference only and are **not applied**; the repo's own files stay authoritative.

## Authority and conflict rules

Use this order when sources disagree:

1. Latest owner-confirmed decision: [spec/DECISIONS-SINCE-V2.0.md](spec/DECISIONS-SINCE-V2.0.md), an accepted ADR in [decisions/](decisions/README.md), or [05-decisions/DECISION_REGISTER.md](05-decisions/DECISION_REGISTER.md).
2. Product behaviour: [00-product/PRODUCT_REQUIREMENTS.md](00-product/PRODUCT_REQUIREMENTS.md) and [00-product/SCOPE.md](00-product/SCOPE.md).
3. Architecture constraints: [01-architecture/](01-architecture/SYSTEM_ARCHITECTURE.md), [architecture/PORTS.md](architecture/PORTS.md) and [core/CORE-EXTRACTION-PLAN.md](core/CORE-EXTRACTION-PLAN.md).
4. Roadmap and slice documents in [02-delivery/](02-delivery/ROADMAP.md) (they translate but do not change product behaviour).
5. Module briefs in [03-modules/](03-modules/CATALOG.md) and the module working docs in `modules/<name>/`.
6. GitHub issues for live assignment and immediate execution. A contradiction with an accepted decision must be raised (Fleet Sync, issue #4), not guessed.
7. Code and tests show what is implemented; they do not silently change the intended specification. Report drift.

`spec/HUB-SPEC.md` is the v2.0 source text, kept for history and detail. Its known stale areas (chat phase labels, password/OTP sign-in prose) are marked inline; where it conflicts with layer 1 above, layer 1 wins.

## Approved phase sequence

1. **P1 — Foundation and access:** tenancy, identities, magic-link sign-in, permissions, roles, tokens, invites, activity, workspaces/projects and web foundation.
2. **P1.5 — Thin chat with summaries:** rooms, messages, mentions, WebSockets, pinned decisions, verifiable summaries, cursors/digest and web chat.
3. **P2 — Kanban and cards:** boards, columns, cards, assignment and basic versioned Markdown editor.
4. **P2.1 — Scrum:** sprints and story points.
5. **P3 — MCP:** authenticated tools and connector guide.
6. **P3.1 — MCP OAuth 2.1.**
7. **P4 — Pages:** nested pages, backlinks and full editor.

This incorporates the 2 December 2026 owner decision to ship chat with summaries immediately after P1 and before Kanban. It supersedes the older v2.0 phase labels that placed chat in P3.

## Product and delivery reference

| Doc | Read when |
|---|---|
| [00-product/PRODUCT_BRIEF.md](00-product/PRODUCT_BRIEF.md) | You are the owner, or new to the product. |
| [00-product/PRODUCT_REQUIREMENTS.md](00-product/PRODUCT_REQUIREMENTS.md) | Building or reviewing any behaviour. |
| [00-product/SCOPE.md](00-product/SCOPE.md), [00-product/GLOSSARY.md](00-product/GLOSSARY.md) | Checking what is in or out of scope, or a term. |
| [01-architecture/SYSTEM_ARCHITECTURE.md](01-architecture/SYSTEM_ARCHITECTURE.md) | Understanding system boundaries. |
| [01-architecture/DOMAIN_MODEL.md](01-architecture/DOMAIN_MODEL.md) | Data and domain questions. |
| [01-architecture/SECURITY_AND_AUTHORIZATION.md](01-architecture/SECURITY_AND_AUTHORIZATION.md) | Auth, RBAC and token questions. |
| [01-architecture/PORTS_AND_ADAPTERS.md](01-architecture/PORTS_AND_ADAPTERS.md) | Host/portability questions (with `architecture/PORTS.md`). |
| [01-architecture/CORE_EXTRACTION_STRATEGY.md](01-architecture/CORE_EXTRACTION_STRATEGY.md) | Core-extraction questions (with `core/CORE-EXTRACTION-PLAN.md`). |
| [02-delivery/ROADMAP.md](02-delivery/ROADMAP.md) | Planning. |
| [02-delivery/IMPLEMENTATION_SLICES.md](02-delivery/IMPLEMENTATION_SLICES.md) + [02-delivery/slices/](02-delivery/slices/) | Starting an issue: the per-issue slice digest (ISSUE-6 to ISSUE-25). |
| [02-delivery/DEPENDENCY_MAP.md](02-delivery/DEPENDENCY_MAP.md), [02-delivery/PHASE_GATES.md](02-delivery/PHASE_GATES.md) | Checking prerequisites and phase gates. |
| [02-delivery/RISKS_AND_OPEN_DECISIONS.md](02-delivery/RISKS_AND_OPEN_DECISIONS.md) | Open owner decisions (OPEN-01 to OPEN-07) and the risk register. |
| [03-modules/CATALOG.md](03-modules/CATALOG.md) | Module list, phases and issues at a glance. |
| [03-modules/\<name\>/README.md](03-modules/CATALOG.md) | A module's brief before starting its issue. |
| [04-agents/START_HERE.md](04-agents/START_HERE.md) | New agent cold start. |
| [04-agents/EXECUTION_WORKFLOW.md](04-agents/EXECUTION_WORKFLOW.md), [04-agents/IMPLEMENTATION_RULES.md](04-agents/IMPLEMENTATION_RULES.md) | How to execute and implement. |
| [04-agents/TESTING_STRATEGY.md](04-agents/TESTING_STRATEGY.md) | Test standards (with `TESTING.md`). |
| [04-agents/DOCUMENTATION_MAINTENANCE.md](04-agents/DOCUMENTATION_MAINTENANCE.md) | Keeping docs current. |
| [05-decisions/DECISION_REGISTER.md](05-decisions/DECISION_REGISTER.md) | Every accepted owner decision (D1-D9, Q1-Q14) and the ADR index. |
| [05-decisions/ADR_TEMPLATE.md](05-decisions/ADR_TEMPLATE.md) | Writing a new ADR. |
| [06-templates/](06-templates/) | Bundle templates: implementation slice, module spec, progress, test plan. |
| [MIGRATION_CROSSWALK.md](MIGRATION_CROSSWALK.md) | Where each pre-merge doc now lives. |
| [SOURCE_REVIEW.md](SOURCE_REVIEW.md) | How the bundle was reviewed against the repo, and its limits. |

## Engineering working docs

| Doc | Read when |
|---|---|
| [spec/HUB-SPEC.md](spec/HUB-SPEC.md) | Building any feature. Sections 3 to 5, 10 and 12 matter for P1. v2.0 text; see the authority order above. |
| [spec/DECISIONS-SINCE-V2.0.md](spec/DECISIONS-SINCE-V2.0.md) | Always, with the spec. Owner decisions after v2.0 and the status of spec section 15. |
| [core/CORE-EXTRACTION-PLAN.md](core/CORE-EXTRACTION-PLAN.md) | Touching core-shaped code, the registry, tenancy, auth, RBAC, shell. Sections 5, 6, 12. |
| [decisions/](decisions/README.md) | Before deciding anything structural. Decisions win over the spec where they differ. |
| [architecture/PORTS.md](architecture/PORTS.md) | Anything that touches realtime, the database connection, jobs, config or the host entry. |
| [TESTING.md](TESTING.md) | Writing or running tests. |
| [GIT.md](GIT.md) | Commits, branches, PRs. |
| [FRONTEND.md](FRONTEND.md) | Web UI work. |
| modules/<name>/ | Per-module SPEC, IMPLEMENTATION-PLAN, PROGRESS, TEST-PLAN. These remain the live working documents; the briefs in `03-modules/` point at them. |
| [features/REGISTRY.md](features/REGISTRY.md) | Status of every module at a glance. |
| [FEATURE-TRACKING.md](FEATURE-TRACKING.md) | Module lifecycle and rules for keeping docs current. |
| [templates/](templates/README.md) | Copy to start a module's working docs; MODULE-LAYOUT.md says where code goes. (`06-templates/` holds the bundle's product-side templates.) |
| proposals/ | Ideas that are not decided. |

## Status vocabulary

`proposed` = planned, not ready; `ready` = scope/dependencies clear; `in-progress` = actively owned; `blocked` = named dependency/decision blocks work; `done` = merged and verified; `deferred` = intentionally outside current phase. A file existing does not mean a feature is implemented.
