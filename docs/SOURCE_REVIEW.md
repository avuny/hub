# Source Review and Rewrite Notes

**Repository:** `https://github.com/avuny/hub/tree/dev` · **Review date:** 2 December 2026.

## Product extracted from the source

Hub is a separate pnpm/Turbo monorepo with Hono server, React/Vite web client and shared packages. It helps Khaled, his team and coding bots coordinate in workspaces/projects. It combines human/bot identities, permissioned roles and scoped tokens, boards/cards, persistent chat, pinned decisions, source-verifiable summaries and MCP access. PostgreSQL/Drizzle is selected. Chat must use WebSockets; host implementation is abstracted behind ports.

## Strengths of the old docs

- Product idea and many domain rules are detailed.
- RBAC, token, summary provenance, cursor and tenant-isolation edge cases are described.
- Owner decision log records major changes.
- Module registry/templates aim for resumable agent work.
- `AGENTS.md`, `.agents/` and issue-based coordination provide concrete engineering rules.

## Structural issues corrected

1. **Competing entry points:** old README, HUB-SPEC, post-v2 decisions, core plan, ADR index, module stubs and AGENTS repeated/overrode each other. New README establishes authority.
2. **Mixed concerns:** product, architecture, API, runtime, phases and critique were in one long spec. New package separates product/architecture/delivery/agent references.
3. **Phase drift:** old spec labels chat P3 and suggested Kanban before chat; Q1 and issues #19–#25 make chat with summaries P1.5 before Kanban.
4. **Stale auth prose:** older spec mentions passwords/OTP or GitHub OAuth; issue #7/Q8 choose magic link only for P1.
5. **Identity/member mismatch:** old conceptual model split entities; issue #6 says one participant row in `core_tenant_members` and requires ADR 0006.
6. **Runtime mismatch:** ADR 0002/old spec implied Node default; D9/ADR 0007 requires host-neutral ports, Workers+DO first candidate and Node fallback. Final host stays open until #18.
7. **Empty module specs:** source registry marks modules proposed; sample workspaces/chat/auth specs still contain generic placeholder sections. New module briefs and issue slices give agents a bounded entrypoint without claiming implementation.
8. **Defaults shown as decisions:** workspace-level chat quota 10 is proposed in #19, not confirmed; email provider prose conflicts (Resend vs SMTP port). Both remain open.
9. **Agent process fragmented:** templates existed, but there was no single cold-start flow joining assignment, prerequisites, acceptance, test evidence, docs and handoff. New agent playbook and integration replacements provide one.

## Sources inspected

Root `README.md`, `AGENTS.md`; `docs/README.md`; `HUB-SPEC.md` (product, domain, auth/RBAC, API, summaries, MCP, web, data/security, acceptance/build order); `DECISIONS-SINCE-V2.0.md`; decision index and available ADR 0004/0005/0007; ports/core-extraction docs; testing/git/frontend; module registry/feature tracking/templates; representative workspaces/chat/auth module stubs; relevant `.agents` rules/workflow; GitHub issues #6–#15 and #17–#25.

## Limitations

- This is a documentation rewrite based on written sources, not a code audit or full implementation-status audit.
- GitHub issue snapshots did not reliably expose labels/assignees/current states; verify live status before claiming or starting work.
- Source references ADRs 0001–0003 and future ADR 0006. Their summaries are grounded in the ADR index/decision sources; keep original ADR files in Git history. Available detailed contents included ADR 0004/0005/0007.
- P2+ issue IDs are intentionally not fabricated.
- The ZIP does not commit to GitHub. It contains a replacement docs tree and companion root-agent/workflow files for review in a documentation PR.

## Recommended adoption sequence

1. Review `docs/05-decisions/DECISION_REGISTER.md` and `docs/02-delivery/RISKS_AND_OPEN_DECISIONS.md` with Khaled.
2. Replace current `docs/` with included `docs/` after checking crosswalk.
3. Replace root `AGENTS.md` and `.agents/workflows/new-module.md` with companion files in `repo-integration/` or port changes manually.
4. Update other skills/rules that still reference old `docs/spec/HUB-SPEC.md`, `DECISIONS-SINCE-V2.0.md`, `docs/TESTING.md` or template paths.
5. Preserve original ADR history; copy original ADRs into an archive folder if desired.
6. Reconcile module status with actual code and GitHub issues. Registry baseline is not a live status feed.
7. Confirm OPEN-01 to OPEN-04 before production-sensitive implementations.
