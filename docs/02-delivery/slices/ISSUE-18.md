# P1-ARCH-02 — Durable Objects spike: hibernation, auth, Neon Hyperdrive and CPU

| Field | Value |
|---|---|
| GitHub issue | [#18](https://github.com/avuny/hub/issues/18) |
| Status/owner | Always verify current issue state and exact `bot:*` label before starting |
| Prerequisites | After #17 port definitions; needs owner-provided Cloudflare Free and Neon. |

## Outcome and bounded scope

Small test room with multiple clients; DO hibernation/resume; auth on upgrade; tenant/room scope; revoke handling; Neon query and multi-statement transaction; measure 2 KB message + JWT + DB query + fan-out to 20 sockets CPU. Run shared contract tests. Report recommendation in `docs/spikes/DO-SPIKE.md`; Khaled decides host.

## Acceptance criteria

Numbers/config/gotchas for five experiments or explicit reason untestable; verify real transaction path; no committed secrets; append evidence to ADR 0007 for owner decision.

## Delivery rules

- Read root `AGENTS.md`, relevant `.agents/` rules and current issue/comments.
- Inspect code/tests; this digest is guidance, not proof of implementation status.
- Stay within issue scope; don't absorb adjacent features.
- Update contracts/registry/en+ar/events lock, schema/migrations, module status and ADRs as applicable.
- Run applicable unit, real DB integration, core-boundary, adapter-contract and Playwright tests.
- One PR to `dev`; include issue link and evidence; hand off Done / Next / Needs.
